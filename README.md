<div align="center">

# 📸 Polaroid Studio

**Capture · Edit · Print**

A fast, privacy-first instant photo studio in the browser. Snap with your camera, upload photos, style classic Polaroid frames with film filters, captions, and stickers, and export or print ready-to-cut A4 sheets.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-polaroid--studio.pages.dev-191816?style=for-the-badge)](https://polaroid-studio.pages.dev/)
[![GitHub](https://img.shields.io/badge/GitHub-akshdeepsingh7%2FPolaroid-76716a?style=for-the-badge&logo=github)](https://github.com/akshdeepsingh7/Polaroid)
[![Privacy](https://img.shields.io/badge/100%25%20Client--Side-Private%20by%20Design-2e2c29?style=for-the-badge)](#-privacy-by-design)

[Open Live App](https://polaroid-studio.pages.dev/) · [Features](#-features) · [Print Layouts](#-a4-print-layouts) · [Shortcuts](#-keyboard-shortcuts) · [Run Locally](#-running-locally)

</div>

---

## ✨ Highlights

- **Zero-Server Privacy** — Every photo, filter, sticker, and print sheet is processed locally in your browser via HTML5 Canvas. Nothing is ever uploaded.
- **Instant Print Ready** — Automatically arranges your Polaroids onto calibrated A4 sheets (`210×297mm`) with optional corner cut guides and organic scrapbook tilt.
- **Zero Build Tools** — Pure HTML, CSS, and vanilla JavaScript with `IndexedDB` persistence so your film tray survives page reloads.

---

## 🚀 Features

### 📷 Capture & Import
- **Built-in Camera** — Take photos directly from your webcam or mobile camera with front/rear camera flip, optional 3-second countdown timer, and a composition grid overlay.
- **Multi-Upload & Drag-and-Drop** — Select multiple photos at once, drag and drop images anywhere in the window, or test the studio immediately with built-in sample photos.

### 🎨 Polaroid Editor
- **9 Film Filters** — `Original`, `Polaroid`, `Gold 200`, `Faded`, `Warm`, `Cool`, `Cine`, `B&W`, and `Sepia` with live thumbnail previews.
- **Fine Adjustments & Framing** — Tune brightness, contrast, saturation, crop/zoom, and 90° rotation.
- **Custom Captions & Typography** — Write personal notes or dates on the Polaroid border using `Caveat`, `Space Mono`, or `Inter`.
- **Stickers & Overlays** — Add, drag, resize, and rotate emoji stickers directly on your photos using a searchable emoji picker with recent history.
- **Film Tray Controls** — Drag and drop Polaroids to reorder, shuffle the tray, duplicate or edit via right-click context menu, and step through full Undo/Redo history.

### 🖨️ A4 Print Sheet & Export
- **Calibrated A4 Layouts** — Switch between 6, 4, 2, or 1 Polaroids per A4 sheet with live multi-page preview.
- **Cut Guides & Scrapbook Tilt** — Toggle corner trim marks for accurate cutting or enable subtle organic rotation for scrapbook spreads.
- **High-Res PNG & Print** — Export individual Polaroids or full A4 sheets as PNGs, or print directly using dedicated `@media print` A4 rules.

---

## 📐 A4 Print Layouts

| Layout | Photos / Page | Polaroid Size | Best For |
| :---: | :---: | :---: | :--- |
| **Grid 6** | `6` | `70 × 85 mm` | Compact wallets, journals & scrapbooks |
| **Grid 4** | `4` | `85 × 103 mm` | Classic medium-format Polaroid prints |
| **Grid 2** | `2` | `120 × 145 mm` | Desk displays & photo gifts |
| **Grid 1** | `1` | `150 × 182 mm` | Full-size statement prints |

---

## 🔒 Privacy by Design

Polaroid Studio runs **100% client-side**:
- **No backend or tracking** — Images never leave your device.
- **Local persistence** — Photos and overlays are stored in your browser's `IndexedDB`, while layout and UI preferences (`PER_PAGE`, cut guides, tilt, recent emojis) are saved in `localStorage`.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl` / `Cmd` + `Z` | Undo last change |
| `Ctrl` / `Cmd` + `Y` or `Ctrl` / `Cmd` + `Shift` + `Z` | Redo |
| `Ctrl` / `Cmd` + `P` | Print A4 sheet |
| `Delete` / `Backspace` | Delete selected sticker overlay |
| `Escape` | Close active modal or context menu |

---

## 🗂️ Project Structure

```text
polaroid/
├── index.html   # App shell, modals, A4 preview & Tailwind CSS layout
├── app.js       # Camera, Canvas filter/overlay engine, Undo/Redo, IndexedDB & export
├── style.css    # Custom animations, Film Tray, A4 grid sizing & @media print rules
└── README.md    # Project documentation
```

---

## 💻 Running Locally

No build step, bundler, or `npm install` is needed.

1. **Clone the repository**
   ```bash
   git clone https://github.com/akshdeepsingh7/Polaroid.git
   cd Polaroid
   ```
2. **Launch in your browser**
   Open `index.html` directly, or start a local static server:
   ```bash
   npx serve .
   ```

> **Note:** Browser camera access (`getUserMedia`) requires a secure context (`https://` or `localhost`). Serving locally via `localhost` enables full camera functionality.

---

## 🛠️ Tech Stack

- **HTML5 & Canvas 2D API** — Real-time film filters, adjustments, sticker compositing, and PNG rendering
- **Vanilla JavaScript** — State management, undo/redo history, drag-and-drop, and camera capture
- **Tailwind CSS (Browser CDN) & Custom CSS** — Responsive UI and pixel-accurate `@media print` A4 sheets
- **IndexedDB & localStorage** — Offline-ready local storage for photos and preferences

---

<div align="center">

**Designed and developed by [Akshdeep Singh](https://github.com/akshdeepsingh7)**  
[Live App](https://polaroid-studio.pages.dev/) · [GitHub Repository](https://github.com/akshdeepsingh7/Polaroid)

</div>
