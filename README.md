# Forgely — AI-Powered Parametric 3D CAD Architecture Studio

[![React 19](https://img.shields.io/badge/React-19.x-blue.svg)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-r174-black.svg)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF.svg)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-green.svg)](https://nodejs.org/)
[![Socket.io](https://img.shields.io/badge/Socket.io-Realtime-010101.svg)](https://socket.io/)

**Forgely** is an interactive, browser-based AI CAD architecture studio that transforms natural language prompts into parametric, multi-part 3D assemblies. Designed for mechanical designers, engineers, and digital artists, Forgely features real-time assembly hierarchy inspection, dynamic exploded views, direct 3D gizmo transformations, multi-user real-time collaboration, and one-click STL/glTF manufacturing exports.

---

## 🌟 Key Features

- 🎬 **Cinematic Landing Entry:** Fast, video-backed entry screen with isolated styling and code-split lazy loading.
- ⚡ **Parametric AI Generation:** Generates true multi-part engineering assemblies rather than uneditable point clouds.
- 💥 **Dynamic Exploded View:** Real-time parametric slider that separates nested components along calculated engineering vectors.
- 🛠️ **Precision 3D Gizmos:** Translate, rotate, and scale individual components in the assembly with full undo/reset support.
- 🔍 **Assembly Inspector:** Complete breakdown of parts, groups, materials, dimensions, and hierarchy.
- 🌐 **Sketchfab Cloud Integration:** Search and import reference 3D models directly into the studio viewport.
- 🖨️ **Production Export:** One-click export to binary **STL** (for 3D printing slicers) and **glTF** (for gaming and AR/VR).
- 👥 **Real-Time Collaboration:** Socket.io synchronization streams live edits across all connected users.

---

## 📁 Clean Project Structure

```
d:\app\
├── client/                     # Frontend Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── landing/        # Landing Page & isolated styling
│   │   │   ├── studio/         # 3D Viewport, Inspector, Exploder, Gizmos
│   │   │   └── common/         # Shared ErrorBoundary & common wrappers
│   │   ├── App.tsx             # Entry view switcher & session persistence
│   │   └── index.css           # CAD studio design system & tokens
├── server/                     # Backend Server & AI Engine
│   ├── index.js                # Express REST API & Socket.io server
│   ├── blueprint_engine.js     # Parametric assembly synthesis
│   ├── master_blueprints.js    # Pre-engineered CAD blueprints
│   └── expert_knowledge.js     # Mechanical heuristics and spatial rules
├── CAD images/                 # Categorized Engineering Dataset
│   ├── aircraft/               # Drones, planes, wings, fuselages
│   ├── furniture/              # Chairs, benches, beds, desks
│   ├── containers/             # Bottles, bowls, cups, vessels
│   ├── vehicles/               # Cars, bikes, chassis
│   ├── mechanical/             # Fasteners, bolts, engines, valves
│   ├── instruments/            # Musical instruments
│   ├── lighting/               # Lamps and lighting fixtures
│   └── accessories/            # Specialized geometric forms
├── docs/                       # Presentation & Technical Materials
│   ├── PRESENTATION_GUIDE.md   # Presentation script, demo flow, and viva Q&A
│   └── ARCHITECTURE.md         # Full system architecture and schemas
└── start.bat                   # One-click launcher for the presentation demo
```

---

## 🚀 Quick Start (Presentation Demo)

### Method 1: One-Click Launch (Recommended)
Double-click `start.bat` in the root folder, or execute:
```cmd
start.bat
```
This automatically launches both backend and frontend servers in separate windows.

### Method 2: Manual Start

1. **Start Backend Server:**
   ```bash
   cd server
   npm install
   npm run dev
   ```

2. **Start Frontend Studio:**
   ```bash
   cd client
   npm install
   npm run dev
   ```

3. Open your browser at:
   ```
   http://localhost:5173
   ```

---

## 🎓 Presentation Resources

Check out the [`docs/`](file:///d:/app/docs/) folder for complete presentation assets:
- **[Presentation & Demo Guide](file:///d:/app/docs/PRESENTATION_GUIDE.md)**: 30-second elevator pitch, live demo script, and answers to 10 common panel viva questions.
- **[System Architecture](file:///d:/app/docs/ARCHITECTURE.md)**: Detailed component breakdown, data schemas, and pipeline flowcharts.
