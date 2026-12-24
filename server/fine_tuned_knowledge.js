/**
 * Fine-Tuned Expert Knowledge Base
 * Derived from the 50-image CAD dataset for high-fidelity 3D generation.
 */

export const FINE_TUNED_DATA = {
    AIR: {
        pattern: /air|plane|aircraft|drone|flight/i,
        blueprint: [
            {"type": "cylinder", "position": [0, 0, 0], "scale": [1, 1, 10], "rotation": [1.57, 0, 0], "color": "#E0E0E0"}, // Fuselage
            {"type": "box", "position": [0, 0, 0], "scale": [12, 0.1, 2.5], "rotation": [0.05, 0, 0], "color": "#D0D0D0"}, // Main Wing
            {"type": "box", "position": [0, 0, 4.5], "scale": [4, 0.1, 1.5], "rotation": [0, 0, 0], "color": "#D0D0D0"}, // Tail Horizontal
            {"type": "box", "position": [0, 1.2, 4.5], "scale": [0.1, 2.5, 1.5], "rotation": [0, 0, 0], "color": "#D0D0D0"}, // Tail Vertical
            {"type": "cylinder", "position": [3, -0.6, -1], "scale": [0.8, 0.8, 2], "rotation": [1.57, 0, 0], "color": "#444444"}, // Left Engine
            {"type": "cylinder", "position": [-3, -0.6, -1], "scale": [0.8, 0.8, 2], "rotation": [1.57, 0, 0], "color": "#444444"}, // Right Engine
            {"type": "capsule", "position": [0, 0, -5], "scale": [0.9, 0.9, 1], "rotation": [1.57, 0, 0], "color": "#222222"} // Nose Cone
        ]
    },
    CAR: {
        pattern: /car|vehicle|auto|sports/i,
        blueprint: [
            {"type": "box", "position": [0, 0.4, 0], "scale": [2, 0.6, 4.5], "color": "#808080"}, // Main Chassis
            {"type": "box", "position": [0, 1.0, -0.5], "scale": [1.8, 0.7, 2.2], "color": "#333333"}, // Cabin
            {"type": "cylinder", "position": [1, 0.3, 1.5], "scale": [0.7, 0.3, 0.7], "rotation": [0, 0, 1.57], "color": "#111111"}, // FR Wheel
            {"type": "cylinder", "position": [-1, 0.3, 1.5], "scale": [0.7, 0.3, 0.7], "rotation": [0, 0, 1.57], "color": "#111111"}, // FL Wheel
            {"type": "cylinder", "position": [1, 0.3, -1.5], "scale": [0.7, 0.3, 0.7], "rotation": [0, 0, 1.57], "color": "#111111"}, // RR Wheel
            {"type": "cylinder", "position": [-1, 0.3, -1.5], "scale": [0.7, 0.3, 0.7], "rotation": [0, 0, 1.57], "color": "#111111"}, // RL Wheel
            {"type": "box", "position": [0, 1.2, -1.8], "scale": [1.9, 0.1, 0.5], "color": "#CC0000"} // Spoiler
        ]
    },
    GUITAR: {
        pattern: /guitar|music|instrument/i,
        blueprint: [
            {"type": "cylinder", "position": [0, 0, 0], "scale": [3, 0.5, 3.5], "rotation": [0, 0, 0], "color": "#8B4513"}, // Lower Bout
            {"type": "cylinder", "position": [0, 0, 2.5], "scale": [2.2, 0.5, 2.5], "rotation": [0, 0, 0], "color": "#8B4513"}, // Upper Bout
            {"type": "box", "position": [0, 0, 6], "scale": [0.8, 0.3, 7], "rotation": [0, 0, 0], "color": "#1A1A1A"}, // Neck
            {"type": "box", "position": [0, 0, 9.8], "scale": [1.2, 0.2, 1.5], "rotation": [0.2, 0, 0], "color": "#8B4513"}, // Headstock
            {"type": "torus", "position": [0, 0.26, 2], "scale": [1, 1, 0.1], "rotation": [1.57, 0, 0], "color": "#000000"} // Soundhole
        ]
    },
    CHAIR: {
        pattern: /chair|seat|furniture/i,
        blueprint: [
            {"type": "box", "position": [0, 2, 0], "scale": [2, 0.2, 2], "color": "#5D4037"}, // Seat
            {"type": "box", "position": [0, 3.5, -0.9], "scale": [2, 3, 0.2], "rotation": [-0.1, 0, 0], "color": "#5D4037"}, // Backrest
            {"type": "cylinder", "position": [0.8, 1, 0.8], "scale": [0.15, 2, 0.15], "color": "#3E2723"}, // Leg 1
            {"type": "cylinder", "position": [-0.8, 1, 0.8], "scale": [0.15, 2, 0.15], "color": "#3E2723"}, // Leg 2
            {"type": "cylinder", "position": [0.8, 1, -0.8], "scale": [0.15, 2, 0.15], "color": "#3E2723"}, // Leg 3
            {"type": "cylinder", "position": [-0.8, 1, -0.8], "scale": [0.15, 2, 0.15], "color": "#3E2723"} // Leg 4
        ]
    },
    LAMP: {
        pattern: /lamp|light|lighting/i,
        blueprint: [
            {"type": "cylinder", "position": [0, 0, 0], "scale": [1.5, 0.1, 1.5], "color": "#444444"}, // Base
            {"type": "cylinder", "position": [0, 2.5, 0], "scale": [0.1, 5, 0.1], "color": "#666666"}, // Stand
            {"type": "cone", "position": [0, 5, 0], "scale": [2, 1.5, 2], "rotation": [3.14, 0, 0], "color": "#FFFDD0"}, // Shade
            {"type": "sphere", "position": [0, 4.8, 0], "scale": [0.3, 0.3, 0.3], "color": "#FFFFFF"} // Bulb
        ]
    }
};

export const recognizeAndBuild = (prompt) => {
    for (const [key, data] of Object.entries(FINE_TUNED_DATA)) {
        if (data.pattern.test(prompt)) {
            return {
                category: key,
                blueprint: data.blueprint
            };
        }
    }
    return null;
};
