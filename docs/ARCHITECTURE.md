# Forgely — System Architecture & Technical Specifications

## 1. System Overview

**Forgely** is a modern, full-stack generative CAD system designed around real-time rendering, parametric geometric construction, and collaborative multi-user editing.

```
d:\app\
├── client/                     # Frontend Application (React 19 + Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── landing/        # Minimalist Cinematic Landing Page
│   │   │   ├── studio/         # 3D Viewport, Assembly Panels, Gizmo Toolbars
│   │   │   └── common/         # ErrorBoundary and shared utilities
│   │   ├── assets/             # Brand logos and vector graphics
│   │   ├── App.tsx             # Root lazy router and session manager
│   │   └── index.css           # Global typography & CAD design tokens
│   └── public/                 # Static fonts, favicons, icons
├── server/                     # Backend Microservice (Node.js + Express)
│   ├── index.js                # Express & Socket.io server entry
│   ├── blueprint_engine.js     # Parametric assembly synthesis engine
│   ├── master_blueprints.js    # Pre-calculated engineering blueprint blueprints
│   ├── expert_knowledge.js     # Geometric taxonomy rules and heuristics
│   └── sketchfab_service.js    # Sketchfab cloud model search & fetcher
├── CAD images/                 # Domain Dataset & Reference Visual Library
│   ├── aircraft/               # Aircraft, drones, wings, fuselage
│   ├── furniture/              # Chairs, benches, beds, desks
│   ├── containers/             # Bottles, bowls, cups, vessels
│   ├── vehicles/               # Cars, bikes, chassis, wheelbases
│   ├── mechanical/             # Bolts, nuts, engines, taps
│   ├── instruments/            # Guitars, stringed instruments
│   ├── lighting/               # Lamps, stems, shades
│   └── accessories/            # Specialized geometric forms
└── docs/                       # Presentation & Technical Guides
    ├── PRESENTATION_GUIDE.md   # Presentation script and viva Q&A
    └── ARCHITECTURE.md         # System design specifications
```

---

## 2. Frontend Architecture (Client)

### Lazy Loading & Routing
- Handled natively in [`client/src/App.tsx`](file:///d:/app/client/src/App.tsx) without third-party routing overhead.
- Landing page state is retained in `sessionStorage` (`forgely_has_entered_studio`) and synchronized with the `#studio` URL hash.
- `Studio` is loaded through `React.lazy()`: heavy libraries (`three`, `@react-three/fiber`, `@react-three/drei`, `socket.io-client`) do not impact landing page load time.

### 3D Viewport & Scene Graph
- **Three.js + R3F Canvas**: Configured with shadow mapping, perspective camera, ambient & directional lighting, and contact grid.
- **Gizmo Transformation**: Integrated `TransformControls` allows translating, rotating, and scaling any individual primitive without affecting other components.
- **Exploded View Vector Engine**: Primitives are dynamically displaced along pre-defined assembly explosion vectors with zero CPU memory overhead.

---

## 3. Backend Architecture (Server)

### Blueprint Engine
- Constructs multi-part hierarchies with discrete bounding dimensions, material definitions (colors, roughness, metalness), and assembly relationships.
- Coordinates with `expert_knowledge.js` to ensure generated parts adhere to mechanical engineering proportions (e.g. 4 symmetric legs for chairs, fuselage-to-wing aspect ratios for aircraft).

### Real-Time WebSocket Collaboration
- Socket.io broadcasts scene updates, primitive additions, deletions, and transform modifications across connected peers in real time with low latency.

---

## 4. Data Specification: `Primitive`

Each generated part conforms to the following schema:

```typescript
export interface Primitive {
  id: string;
  type: 'box' | 'sphere' | 'cylinder' | 'torus' | 'cone' | 'capsule' | 'mesh';
  position: [number, number, number];
  scale: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  metalness?: number;
  roughness?: number;
  wireframe?: boolean;
  metadata?: {
    id: string;
    name: string;
    category?: string;
    assembly?: {
      group: string;
      order: number;
      direction: [number, number, number];
    };
  };
}
```

