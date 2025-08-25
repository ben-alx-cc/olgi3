# 3D Interactive Experience

Ein hochwertiges, performantes 3D-Web-Projekt mit Three.js, optimiert für iOS Safari und GitHub Pages.

## Features

- 🎯 **iOS Safari optimiert**: DPR-Limit, Touch-Events, WebGL1-Kompatibilität
- ✨ **Realistische 3D-Grafik**: HDRI-Umgebungslicht, PBR-Materialien, weiche Schatten
- 👆 **Touch-Interaktion**: Responsive Touch-Events mit visuellen Feedback
- 📱 **Responsive Design**: Quadratisches Canvas, optimiert für Mobile
- 🚀 **GitHub Pages ready**: Keine Build-Tools erforderlich

## Technische Details

### Performance-Optimierungen für iOS:
- Device Pixel Ratio auf maximal 2 begrenzt
- `preventDefault()` für Touch-Events um Zoom/Scroll zu verhindern
- WebGL1-kompatible Features
- Effizientes Shadow-Mapping

### 3D-Features:
- **HDRI-Beleuchtung**: Studio-Umgebung von Poly Haven
- **PBR-Material**: Normal Maps, Roughness Maps für realistischen Look
- **Animationen**: Sanfte Rotation und "Atmung"-Effekt
- **Touch-Feedback**: Elastische Verformung + Material-Shifts

## Dateistruktur

```
webapp/
├── index.html          # HTML-Struktur
├── style.css           # Responsive CSS-Design
├── main.js             # Three.js Hauptlogik
├── assets/
│   ├── studio_small_02_1k.hdr     # HDRI-Umgebung (1.6MB)
│   ├── rock_wall_06_nor_gl_1k.jpg # Normal Map (1.1MB)
│   └── rock_wall_06_rough_1k.jpg  # Roughness Map (259KB)
└── README.md
```

## Setup für GitHub Pages

1. Repository auf GitHub erstellen
2. Alle Dateien committen und pushen
3. In Repository-Settings → Pages → Source: "Deploy from a branch"
4. Branch: "main", Folder: "/ (root)"
5. GitHub Pages URL verwenden

## Browser-Kompatibilität

- ✅ iOS Safari 12+
- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Edge 80+

## Performance-Hinweise

- **Mobile**: Automatische Anpassung an Bildschirmgröße
- **Speicher**: Optimierte Texturen und DPR-Limits
- **Touch**: Native Touch-Events ohne Framework-Overhead

## Steuerung

- **Orbiting**: Touch/Maus ziehen um das Objekt zu drehen
- **Zoom**: Pinch/Scroll zum Zoomen
- **Touch-Interaktion**: Tippen für visuelles Feedback
- **Vollbild**: Button in der oberen Leiste
- **Reset**: Ansicht zurücksetzen

---

Entwickelt für optimale Performance auf iOS Safari und mobile Geräte.
