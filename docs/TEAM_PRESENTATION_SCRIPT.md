# 5-Minute 3-Member Presentation Script: Forgely

**Total Duration:** ~5 Minutes (Strictly timed for academic or technical project evaluations)  
**Project Name:** Forgely — AI-Powered Parametric 3D CAD Architecture Studio  
**Live Demo URL:** `http://localhost:5173`

---

## Quick Timing Overview

| Speaker | Role | Timing | Key Focus |
| :--- | :--- | :--- | :--- |
| **Member 1** | The Pitch & Problem Statement | 0:00 – 1:35 (1.5 min) | Problem in CAD, Forgely Solution, Landing Page & Code Architecture |
| **Member 2** | Architecture, AI Engine & Live Generation | 1:35 – 3:20 (1.75 min) | Parametric Blueprint Engine, Assembly Generation, Exploded View Demo |
| **Member 3** | 3D Editing, Manufacturing Export & Future Scope | 3:20 – 5:00 (1.65 min) | Gizmo Transforms, STL/glTF Export, Real-time Sync, Conclusion & Q&A |

---

## 🎤 MEMBER 1: Problem Statement, Vision & Architecture (0:00 – 1:35)

*(Screen is showing the Forgely Cinematic Landing Page at `http://localhost:5173`)*

### Spoken Script:
> "Good morning, respected professors and panel members. Today, our team is proud to present **Forgely** — an AI-powered, parametric 3D CAD Architecture Studio.
> 
> In traditional engineering design, CAD tools like SolidWorks, AutoCAD, and Blender require hundreds of hours of manual training. Designers spend hours drafting individual sketches, extruding profiles, and manually constraining joints. Even worse, modern generative AI tools like text-to-mesh models only output monolithic, messy point clouds or STL blobs that cannot be edited, cannot be exploded, and cannot be manufactured.
> 
> **Forgely solves this gap.** We allow anyone to describe a part or physical assembly in plain English, and within seconds, Forgely synthesizes a structured, multi-part, parametric 3D assembly. 
> 
> As you can see on screen, our application starts with a cinematic, high-performance entry interface. To ensure lightning-fast performance, we designed a **code-split architecture** using React 19's `React.lazy` and `Suspense`. The landing page bundle is under 200 KB, deferring the heavy 3D rendering and WebSockets engines until we enter the studio.
> 
> Now, let’s enter the studio, and I will hand over to [Member 2's Name] to show how our AI and parametric assembly engine work under the hood."

👉 **Action:** Member 1 clicks **"Start for Free"** or **"See it in action"**, transitioning cleanly into the 3D Studio viewport.

---

## 🎤 MEMBER 2: Tech Stack, Blueprint Engine & Exploded View Demo (1:35 – 3:20)

*(Screen is now inside the 3D Studio viewport with the contact grid and CAD toolbars)*

### Spoken Script:
> "Thank you, [Member 1's Name].
> 
> On the technical side, Forgely is built with a modern full-stack architecture:
> - On the frontend, we use **React 19, TypeScript, and Three.js via React Three Fiber**.
> - On the backend, we run an **Express.js and Socket.io engine** integrated with an expert geometric knowledge base.
> 
> Unlike ordinary AI tools, Forgely doesn’t guess random meshes. It understands mechanical taxonomy. For example, when generating aircraft, it enforces fuselage-to-wing proportions, dihedral wing angles, and engine nacelle placements based on reference CAD engineering datasets.
> 
> Let's see this in action:
> *(Member 2 types prompt or selects "Quadcopter Drone" from the blueprints menu)*
> 
> Look at the generated 3D model. This is not a static mesh. It is a hierarchical assembly composed of a central carbon-fiber fuselage, four cross arms, high-RPM brushless motor mounts, aerodynamic rotor blades, and landing skids.
> 
> One of our proudest innovations is the **Parametric Exploded View Engine**. 
> *(Member 2 toggles 'Exploded View' and slowly drags the slider)*
> 
> Watch as I drag this slider from 0 to 100%. Each part calculates its displacement vector:
> $$\vec{P}_{\text{render}} = \vec{P}_{\text{base}} + (\vec{D}_{\text{assembly}} \times \text{explodeAmount})$$
> Every sub-component expands outward along its physical assembly axis without colliding. Engineers can inspect internal components, check clearances, and understand the construction hierarchy instantly.
> 
> Now, [Member 3's Name] will demonstrate how engineers can modify these parts and export them for real-world production."

👉 **Action:** Member 2 keeps the assembly slightly exploded or reassembles it, then passes the mouse/microphone to Member 3.

---

## 🎤 MEMBER 3: 3D Gizmos, Manufacturing Export & Closing (3:20 – 5:00)

*(Screen is focused on the 3D model in the viewport)*

### Spoken Script:
> "Thank you, [Member 2's Name].
> 
> Once an assembly is generated, an engineer needs the ability to refine, scale, and manipulate each component. Forgely provides an interactive **Edit Mode**.
> 
> *(Member 3 clicks 'Enter Edit Mode' and selects one of the rotor blades)*
> 
> Notice how the **3D Transform Gizmo** appears directly on the selected primitive. We can seamlessly switch between:
> 1. **Translate Mode** to position parts along X, Y, and Z axes.
> 2. **Rotate Mode** for orientation and alignment.
> 3. **Scale Mode** to adjust local dimensions.
> We also provide one-click part isolation, duplication, and hiding.
> 
> In addition, Forgely supports **Real-Time Collaboration** via Socket.io. If a team of engineers is working across different locations, every transformation, part addition, and prompt syncs across connected clients instantly.
> 
> Finally, a CAD model is only valuable if it can be manufactured. We built a client-side **Manufacturing Export Pipeline**:
> *(Member 3 clicks 'Export STL' or 'Export glTF')*
> - Clicking **Export STL** generates an industry-standard binary stereolithography file ready to be loaded straight into 3D printer slicers like Cura or PrusaSlicer.
> - Clicking **glTF** exports full materials, roughness, and metalness for game engines or WebGL viewers.
> 
> In conclusion, **Forgely** bridges the gap between natural language AI and precision CAD engineering. It empowers architects, students, and engineers to turn ideas into physical parts in seconds.
> 
> Thank you, and our team is now open to any questions from the panel!"

---

## 💡 Quick Tips for Tomorrow's Presentation

1. **Practice the Handoffs:** Spend 5 minutes today practicing the 2 transitions (`Member 1 -> Member 2` and `Member 2 -> Member 3`). Crisp handoffs show strong team coordination.
2. **One Person on Mouse/Screen:** It works best if Member 2 or 3 controls the mouse while speaking, or have one teammate operate the UI while the other talks.
3. **If Wi-Fi is Slow:** The pre-engineered blueprints (like Drone, Chair, Engine) work completely locally and offline! Use the blueprint dropdown for instant 0-second generation.

