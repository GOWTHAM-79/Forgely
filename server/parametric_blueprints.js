/**
 * Parametric Master Blueprint Engine
 * Supports dynamic dimensions and web-informed specifications.
 */

export const PARAMETRIC_BLUEPRINTS = {
    HAMMER: {
        pattern: /hammer|mallet|sledge|grabcad/i,
        generate: (dims = { x: 1, y: 1 }) => {
            const primitives = [];
            const h = dims.y * 5 || 5; 
            const w = dims.x * 2.5 || 2.5;

            // GRABCAD ARCHITECTURE: MULTI-SECTION FORGED HANDLE
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;
                primitives.push({
                    "type": "box",
                    "position": [Math.cos(angle) * 0.15, -h*0.6, Math.sin(angle) * 0.15],
                    "scale": [0.1, h*0.6, 0.1],
                    "rotation": [0, angle, 0],
                    "color": "#1F2937"
                }); // Octagonal Grip Segments
            }
            primitives.push({"type": "cylinder", "position": [0, -h*0.2, 0], "scale": [0.25, h*0.4, 0.25], "color": "#78350F"}); // Inner Shaft
            primitives.push({"type": "sphere", "position": [0, -h*0.95, 0], "scale": [0.4, 0.4, 0.4], "color": "#111827"}); // Pommel Cap

            // GRABCAD ARCHITECTURE: FORGED STEEL HEAD (15+ Parts)
            const hy = 1.5;
            primitives.push({"type": "box", "position": [0, hy, 0], "scale": [1.2, 1.0, 1.0], "color": "#334155"}); // Main Forged Block
            primitives.push({"type": "cylinder", "position": [0.8, hy, 0], "scale": [1.1, 0.3, 1.1], "rotation": [0, 0, 1.57], "color": "#64748B"}); // Striker Face
            primitives.push({"type": "cone", "position": [1.2, hy, 0], "scale": [0.8, 0.2, 0.8], "rotation": [0, 0, 1.57], "color": "#94A3B8"}); // Striker Bevel
            
            // DUAL-FORKED CLAW (Architect Grade)
            for (let i = -1; i <= 1; i += 2) {
                primitives.push({
                    "type": "box",
                    "position": [-0.8, hy + 0.2, i * 0.15],
                    "scale": [1.2, 0.1, 0.35],
                    "rotation": [0, 0, 0.7],
                    "color": "#1E293B"
                }); // Upper Claw Prongs
                primitives.push({
                    "type": "box",
                    "position": [-0.6, hy - 0.1, i * 0.15],
                    "scale": [0.8, 0.1, 0.3],
                    "rotation": [0, 0, -0.4],
                    "color": "#1E293B"
                }); // Lower Reinforcement
            }

            // TECHNICAL PLATES & LOGOS
            primitives.push({"type": "box", "position": [0, hy, 0.55], "scale": [0.4, 0.4, 0.1], "color": "#0EA5E9"}); // Gemma Tech Plate
            primitives.push({"type": "cylinder", "position": [0, hy + 0.55, 0], "scale": [0.2, 0.1, 0.2], "color": "#CBD5E1"}); // Top Tension Bolt

            return primitives;
        }
    },
    AIR: {
        pattern: /air|plane|aircraft|drone|flight|hydrone/i,
        generate: (dims = { x: 1, y: 1 }) => {
            const primitives = [];
            const wingSpan = dims.x * 2 || 6;
            const bodyLength = dims.y * 1.5 || 5;
            const bodyColor = "#F8FAFC";
            const detailColor = "#334155";

            // FUSELAGE
            primitives.push({"type": "capsule", "position": [0, 0, 0], "scale": [1, 1, bodyLength], "rotation": [1.57, 0, 0], "color": bodyColor});
            
            // WINGS (Professional tapered look)
            primitives.push({"type": "box", "position": [wingSpan/2, 0, 0], "scale": [wingSpan, 0.1, 1.5], "rotation": [0, -0.2, 0.1], "color": bodyColor});
            primitives.push({"type": "box", "position": [-wingSpan/2, 0, 0], "scale": [wingSpan, 0.1, 1.5], "rotation": [0, 0.2, -0.1], "color": bodyColor});
            
            // ENGINES/MOTORS
            [wingSpan/3, -wingSpan/3].forEach(x => {
                primitives.push({"type": "cylinder", "position": [x, -0.3, 0], "scale": [0.6, 0.6, 1.2], "rotation": [1.57, 0, 0], "color": detailColor});
                primitives.push({"type": "sphere", "position": [x, -0.3, -0.7], "scale": [0.4, 0.4, 0.1], "color": "#111"}); // Intake
            });

            // TAIL ASSEMBLY
            primitives.push({"type": "box", "position": [0, 0.8, bodyLength/2], "scale": [0.05, 1.2, 0.8], "rotation": [0.3, 0, 0], "color": bodyColor});
            primitives.push({"type": "box", "position": [0.8, 0.1, bodyLength/2 + 0.2], "scale": [1.5, 0.05, 0.6], "color": bodyColor});
            primitives.push({"type": "box", "position": [-0.8, 0.1, bodyLength/2 + 0.2], "scale": [1.5, 0.05, 0.6], "color": bodyColor});

            return primitives;
        }
    }
};

export const parametricGenerate = (prompt) => {
    // Extract dimensions like "30.55, 50.55"
    const dimMatch = prompt.match(/(\d+\.?\d*)\s*,\s*(\d+\.?\d*)/);
    const dims = dimMatch ? { x: parseFloat(dimMatch[1]) / 10, y: parseFloat(dimMatch[2]) / 10 } : { x: 1, y: 1 };

    for (const [key, data] of Object.entries(PARAMETRIC_BLUEPRINTS)) {
        if (data.pattern.test(prompt)) {
            return data.generate(dims);
        }
    }
    return null;
};
