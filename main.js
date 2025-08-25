/**
 * 3D Interactive Experience - Optimiert für iOS Safari
 * 
 * Wichtige iOS-Optimierungen:
 * - DPR ist auf max. 2 begrenzt um Speicherprobleme zu vermeiden
 * - Touch-Events verwenden preventDefault() um Zoom/Scroll zu verhindern
 * - WebGL1-kompatibel (keine WebGL2-Features)
 * - Performante Beleuchtung und Materialien
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

let scene, camera, renderer, controls, centralObject, clock;
let pmremGenerator, envMap;
let originalMaterial = {};
let isAnimating = false;

// UI-Elemente
const canvas = document.getElementById('canvas');
const canvasContainer = document.getElementById('canvasContainer');

// Initialisierung
init();
animate();

function init() {
    // Three.js Scene Setup
    scene = new THREE.Scene();
    
    // Kamera - 9:16 Format für Smartphone hochkant
    const aspectRatio = window.innerWidth / window.innerHeight;
    camera = new THREE.PerspectiveCamera(75, aspectRatio, 0.1, 100);
    camera.position.set(0, 0, 5);
    
    // Renderer mit iOS-Optimierungen
    renderer = new THREE.WebGLRenderer({ 
        canvas: canvas,
        antialias: true, 
        powerPreference: "high-performance",
        alpha: false
    });
    
    // Wichtig: DPR auf max. 2 begrenzen für iOS Performance
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    
    // Farbmanagement für realistische Darstellung
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    
    // Schatten aktivieren für realistisches Licht
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // PMREM Generator für HDRI-Verarbeitung
    pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    
    // OrbitControls mit Dämpfung
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = true;
    controls.enablePan = false; // Pan deaktiviert für bessere Touch-Erfahrung
    controls.maxDistance = 10;
    controls.minDistance = 2;
    
    // HDRI-Umgebungslicht laden
    loadEnvironment();
    
    // Beleuchtung hinzufügen
    setupLighting();
    
    // Zentrales 3D-Objekt erstellen
    createCentralObject();
    
    // Event Listeners
    setupEventListeners();
    
    // Clock für Animationen
    clock = new THREE.Clock();
    
    console.log('3D Scene initialized successfully');
}

function loadEnvironment() {
    const rgbeLoader = new RGBELoader();
    
    rgbeLoader.load('assets/studio_small_02_1k.hdr', function(texture) {
        // HDRI-Textur für PMREM vorbereiten
        envMap = pmremGenerator.fromEquirectangular(texture).texture;
        
        // Umgebung für Szene setzen
        scene.environment = envMap;
        scene.background = envMap;
        scene.backgroundBlurriness = 0.1; // Leichter Blur für sanfteren Look
        
        // Original-Textur kann entsorgt werden
        texture.dispose();
        
        console.log('HDRI environment loaded successfully');
    }, undefined, function(error) {
        console.error('Error loading HDRI:', error);
        // Fallback: Einfache Umgebungsfarbe
        scene.background = new THREE.Color(0x111111);
    });
}

function setupLighting() {
    // Hauptlicht - gerichtetes Licht mit weichen Schatten
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    directionalLight.castShadow = true;
    
    // Schatten-Eigenschaften für weiche Schatten
    directionalLight.shadow.mapSize.width = 1024;
    directionalLight.shadow.mapSize.height = 1024;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;
    directionalLight.shadow.radius = 8; // Weiche Schatten
    directionalLight.shadow.blurSamples = 25;
    
    scene.add(directionalLight);
    
    // Zusätzliches Fülllicht
    const fillLight = new THREE.DirectionalLight(0x4488ff, 0.3);
    fillLight.position.set(-3, 2, -2);
    scene.add(fillLight);
    
    // Umgebungslicht für weiche Grundbeleuchtung
    const ambientLight = new THREE.AmbientLight(0x404040, 0.2);
    scene.add(ambientLight);
}

function createCentralObject() {
    // Hochauflösende TorusKnot-Geometrie für detaillierte Struktur
    const geometry = new THREE.TorusKnotGeometry(1.2, 0.4, 120, 32);
    
    // Texturen laden
    const textureLoader = new THREE.TextureLoader();
    const normalMap = textureLoader.load('assets/rock_wall_06_nor_gl_1k.jpg');
    const roughnessMap = textureLoader.load('assets/rock_wall_06_rough_1k.jpg');
    
    // PBR-Material mit realistischen Eigenschaften
    const material = new THREE.MeshStandardMaterial({
        color: 0x8a8a8a,
        metalness: 0.7,
        roughness: 0.3,
        normalMap: normalMap,
        normalScale: new THREE.Vector2(0.8, 0.8),
        roughnessMap: roughnessMap,
        envMapIntensity: 1.0
    });
    
    // Original-Material-Eigenschaften speichern für Interaktionen
    originalMaterial = {
        color: material.color.clone(),
        metalness: material.metalness,
        roughness: material.roughness,
        emissive: material.emissive.clone()
    };
    
    centralObject = new THREE.Mesh(geometry, material);
    centralObject.castShadow = true;
    centralObject.receiveShadow = true;
    
    scene.add(centralObject);
    
    console.log('Central object created');
}

function setupEventListeners() {
    // Resize-Handling
    window.addEventListener('resize', onWindowResize, false);
    
    // Touch-Events für iOS Safari (passive: false wichtig!)
    renderer.domElement.addEventListener('touchstart', onTouchStart, { passive: false });
    renderer.domElement.addEventListener('touchmove', onTouchMove, { passive: false });
    
    // Mouse-Events für Desktop
    renderer.domElement.addEventListener('mousedown', onMouseDown, false);
    
    // Keine UI-Buttons mehr
    
    // Verhindere Kontext-Menü auf der Canvas
    renderer.domElement.addEventListener('contextmenu', function(e) {
        e.preventDefault();
    });
}

function onTouchStart(event) {
    // Wichtig: preventDefault() verhindert iOS Safari Zoom/Scroll
    event.preventDefault();
    
    if (!isAnimating) {
        triggerTouchInteraction();
    }
}

function onTouchMove(event) {
    // Verhindere Scrollen während Touch-Bewegung auf Canvas
    event.preventDefault();
}

function onMouseDown(event) {
    if (!isAnimating) {
        triggerTouchInteraction();
    }
}

function triggerTouchInteraction() {
    if (isAnimating) return;
    
    isAnimating = true;
    
    const material = centralObject.material;
    const targetScale = 1.15;
    
    // Impuls-Animation: Elastische Verformung
    animateProperty(centralObject.scale, 'x', 1, targetScale, 200, 'easeOutElastic')
        .then(() => animateProperty(centralObject.scale, 'x', targetScale, 1, 300, 'easeInOutQuad'));
    
    animateProperty(centralObject.scale, 'y', 1, targetScale, 200, 'easeOutElastic')
        .then(() => animateProperty(centralObject.scale, 'y', targetScale, 1, 300, 'easeInOutQuad'));
    
    animateProperty(centralObject.scale, 'z', 1, targetScale, 200, 'easeOutElastic')
        .then(() => animateProperty(centralObject.scale, 'z', targetScale, 1, 300, 'easeInOutQuad'));
    
    // Material-Shift: Subtiler Glanz ohne Farbverlust
    // Leichter emissive Effekt für Glanz
    const targetEmissive = new THREE.Color(0x222244);
    animateProperty(material.emissive, 'r', material.emissive.r, targetEmissive.r, 300, 'easeOutQuad')
        .then(() => animateProperty(material.emissive, 'r', targetEmissive.r, originalMaterial.emissive.r, 400, 'easeInQuad'));
    
    animateProperty(material.emissive, 'g', material.emissive.g, targetEmissive.g, 300, 'easeOutQuad')
        .then(() => animateProperty(material.emissive, 'g', targetEmissive.g, originalMaterial.emissive.g, 400, 'easeInQuad'));
    
    animateProperty(material.emissive, 'b', material.emissive.b, targetEmissive.b, 300, 'easeOutQuad')
        .then(() => animateProperty(material.emissive, 'b', targetEmissive.b, originalMaterial.emissive.b, 400, 'easeInQuad'));
    
    // Metalness Animation (subtiler)
    animateProperty(material, 'metalness', originalMaterial.metalness, 0.85, 300, 'easeOutQuad')
        .then(() => animateProperty(material, 'metalness', 0.85, originalMaterial.metalness, 400, 'easeInQuad'));
    
    // Roughness Animation (weniger extrem)
    animateProperty(material, 'roughness', originalMaterial.roughness, 0.2, 300, 'easeOutQuad')
        .then(() => animateProperty(material, 'roughness', 0.2, originalMaterial.roughness, 400, 'easeInQuad'))
        .then(() => { isAnimating = false; });
    
    console.log('Touch interaction triggered');
}

// Einfache Animation-Engine (vermeidet externe Abhängigkeiten)
function animateProperty(obj, prop, from, to, duration, easing = 'linear') {
    return new Promise(resolve => {
        const startTime = performance.now();
        
        function animate(time) {
            const elapsed = time - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            let easedProgress = progress;
            switch(easing) {
                case 'easeOutElastic':
                    easedProgress = progress === 1 ? 1 : -Math.pow(2, -10 * progress) * Math.sin((progress * 10 - 0.75) * (2 * Math.PI) / 3) + 1;
                    break;
                case 'easeOutQuad':
                    easedProgress = 1 - (1 - progress) * (1 - progress);
                    break;
                case 'easeInQuad':
                    easedProgress = progress * progress;
                    break;
                case 'easeInOutQuad':
                    easedProgress = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
                    break;
            }
            
            obj[prop] = from + (to - from) * easedProgress;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                resolve();
            }
        }
        
        requestAnimationFrame(animate);
    });
}

function onWindowResize() {
    // Canvas füllt kompletten Bildschirm (9:16 Format)
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    
    // DPR-Limit beibehalten
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    console.log('Window resized:', window.innerWidth, 'x', window.innerHeight);
}

// UI-Funktionen entfernt da keine Buttons mehr vorhanden

function animate() {
    requestAnimationFrame(animate);
    
    const elapsedTime = clock.getElapsedTime();
    
    if (centralObject) {
        // Sanfte Rotation
        centralObject.rotation.y = elapsedTime * 0.1;
        centralObject.rotation.x = Math.sin(elapsedTime * 0.05) * 0.1;
        
        // Subtile "Atmung" - Pulsation
        const breathScale = 1 + Math.sin(elapsedTime * 1.5) * 0.02;
        if (!isAnimating) {
            centralObject.scale.setScalar(breathScale);
        }
    }
    
    // Controls update für Dämpfung
    controls.update();
    
    // Render
    renderer.render(scene, camera);
}

// Cleanup bei Seitenwechsel
window.addEventListener('beforeunload', function() {
    if (pmremGenerator) pmremGenerator.dispose();
    if (renderer) renderer.dispose();
});

// Debug-Info für Entwicklung
console.log('Three.js version:', THREE.REVISION);
console.log('WebGL context:', renderer.getContext());
console.log('Device Pixel Ratio (limited):', Math.min(window.devicePixelRatio, 2));
