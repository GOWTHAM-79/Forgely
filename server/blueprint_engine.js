/**
 * High-Fidelity Blueprint Engine
 * These blueprints are "Senior CAD Architect" level (20-40 primitives).
 * They ensure a professional result even if the AI is "lazy".
 */

export const HIGH_FIDELITY_BLUEPRINTS = {
    AIR: {
        pattern: /air|plane|aircraft|drone|flight/i,
        generate: (style = {}) => [
            // FUSELAGE (Tapered)
            {"type": "capsule", "position": [0, 0, -3], "scale": [1, 1, 3], "rotation": [1.57, 0, 0], "color": style.body || "#E5E7EB"},
            {"type": "cylinder", "position": [0, 0, 0], "scale": [1.1, 1.1, 4], "rotation": [1.57, 0, 0], "color": style.body || "#F3F4F6"},
            {"type": "capsule", "position": [0, 0, 4], "scale": [0.8, 0.8, 3], "rotation": [1.57, 0, 0], "color": style.body || "#E5E7EB"},
            
            // COCKPIT
            {"type": "sphere", "position": [0, 0.4, -4.5], "scale": [0.7, 0.4, 1.2], "color": "#1F2937", "metalness": 0.9},
            
            // WINGS (Main)
            {"type": "box", "position": [3.5, 0, 0.5], "scale": [7, 0.15, 2.5], "rotation": [0, -0.15, 0.05], "color": style.wing || "#D1D5DB"},
            {"type": "box", "position": [-3.5, 0, 0.5], "scale": [7, 0.15, 2.5], "rotation": [0, 0.15, -0.05], "color": style.wing || "#D1D5DB"},
            
            // ENGINES (Nacelles)
            {"type": "cylinder", "position": [3, -0.6, -0.5], "scale": [0.9, 0.9, 2.2], "rotation": [1.57, 0, 0], "color": "#374151"},
            {"type": "sphere", "position": [3, -0.6, -1.5], "scale": [0.7, 0.7, 0.2], "color": "#111827"}, // Intake fan
            {"type": "cylinder", "position": [-3, -0.6, -0.5], "scale": [0.9, 0.9, 2.2], "rotation": [1.57, 0, 0], "color": "#374151"},
            {"type": "sphere", "position": [-3, -0.6, -1.5], "scale": [0.7, 0.7, 0.2], "color": "#111827"},
            
            // TAIL ASSEMBLY
            {"type": "box", "position": [0, 1.5, 5.5], "scale": [0.1, 2.5, 1.8], "rotation": [0.3, 0, 0], "color": "#D1D5DB"}, // Vertical
            {"type": "box", "position": [1.5, 0.2, 5.8], "scale": [3, 0.1, 1.5], "rotation": [0, -0.2, 0], "color": "#D1D5DB"}, // Horiz R
            {"type": "box", "position": [-1.5, 0.2, 5.8], "scale": [3, 0.1, 1.5], "rotation": [0, 0.2, 0], "color": "#D1D5DB"}, // Horiz L
            
            // LANDING GEAR (Retracted Look)
            {"type": "box", "position": [1.2, -0.5, 0], "scale": [0.4, 0.2, 1.5], "color": "#1F2937"},
            {"type": "box", "position": [-1.2, -0.5, 0], "scale": [0.4, 0.2, 1.5], "color": "#1F2937"}
        ]
    },
    CAR: {
        pattern: /car|vehicle|auto|sports/i,
        generate: (style = {}) => [
            // CHASSIS
            {"type": "box", "position": [0, 0.5, 0], "scale": [2.2, 0.6, 5], "color": style.body || "#1F2937"},
            {"type": "box", "position": [0, 1.2, -0.2], "scale": [1.9, 0.8, 2.8], "color": style.body || "#1F2937"},
            
            // WINDOWS
            {"type": "box", "position": [0, 1.3, -0.5], "scale": [1.8, 0.6, 2.4], "color": "#000000", "metalness": 0.8},
            
            // WHEELS
            {"type": "cylinder", "position": [1.1, 0.4, 1.8], "scale": [0.8, 0.4, 0.8], "rotation": [0, 0, 1.57], "color": "#111827"},
            {"type": "cylinder", "position": [-1.1, 0.4, 1.8], "scale": [0.8, 0.4, 0.8], "rotation": [0, 0, 1.57], "color": "#111827"},
            {"type": "cylinder", "position": [1.1, 0.4, -1.8], "scale": [0.8, 0.4, 0.8], "rotation": [0, 0, 1.57], "color": "#111827"},
            {"type": "cylinder", "position": [-1.1, 0.4, -1.8], "scale": [0.8, 0.4, 0.8], "rotation": [0, 0, 1.57], "color": "#111827"},
            
            // DETAILS
            {"type": "box", "position": [0.8, 0.6, -2.4], "scale": [0.4, 0.2, 0.1], "color": "#FFD700"}, // Headlight R
            {"type": "box", "position": [-0.8, 0.6, -2.4], "scale": [0.4, 0.2, 0.1], "color": "#FFD700"}, // Headlight L
            {"type": "box", "position": [0, 1.4, 2.2], "scale": [2, 0.1, 0.6], "color": "#991B1B"} // Tail light strip
        ]
    }
};

export const hybridGenerate = (prompt) => {
    for (const [key, data] of Object.entries(HIGH_FIDELITY_BLUEPRINTS)) {
        if (data.pattern.test(prompt)) {
            return data.generate();
        }
    }
    return null;
};
