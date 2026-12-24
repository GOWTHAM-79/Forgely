/**
 * Architect-Grade Blueprint Engine
 * High-fidelity, professionally engineered parametric models.
 */

const createMetadata = (id, name, type, group, dir, dist, isInternal = false) => ({
    id, name, type, editable: true, 
    assembly: { group, explodeDirection: dir, explodeDistance: dist, isInternal, assemblyOrder: 1 }
});

export const PROFESSIONAL_BLUEPRINTS = {
    DRONE: {
        pattern: /drone|quadcopter|uav/i,
        generate: () => {
            const primitives = [];
            const chassisColor = "#1E293B"; 
            const armColor = "#475569";
            const motorColor = "#94A3B8";
            const propColor = "#38BDF8"; 
            const glowRed = "#EF4444";
            const glowGreen = "#22C55E";

            // CENTRAL CHASSIS - Aerodynamic capsule
            primitives.push({"type": "capsule", "position": [0, 0, 0], "scale": [0.8, 1.6, 0.8], "rotation": [1.57, 0, 0], "color": chassisColor, "metadata": createMetadata("chassis", "Aerodynamic Chassis", "body", "Structural", [0,0,0], 0)});
            
            // Top Battery Cover
            primitives.push({"type": "box", "position": [0, 0.25, -0.2], "scale": [0.8, 0.15, 1.2], "color": "#111827", "metadata": createMetadata("battery", "Battery Cover", "power", "Power", [0,1,0], 2, true)});
            
            // CAMERA GIMBAL (Under front)
            primitives.push({"type": "cylinder", "position": [0, -0.2, 0.8], "scale": [0.15, 0.2, 0.15], "rotation": [1.57, 0, 0], "color": armColor, "metadata": createMetadata("gimbal_mount", "Gimbal Mount", "sensor", "Electronics", [0, -1, 0], 1)});
            primitives.push({"type": "sphere", "position": [0, -0.4, 0.9], "scale": [0.25, 0.25, 0.25], "color": "#000", "metadata": createMetadata("gimbal_cam", "Camera Ball", "sensor", "Electronics", [0, -1, 1], 2)});
            primitives.push({"type": "cylinder", "position": [0, -0.4, 1.1], "scale": [0.15, 0.1, 0.15], "rotation": [1.57, 0, 0], "color": "#0EA5E9", "metadata": createMetadata("lens", "Camera Lens", "sensor", "Electronics", [0, -1, 1.2], 2.5)});

            // QUAD ARMS & MOTORS
            const positions = [
                {x: 1.2, z: 1.2, rotY: -Math.PI / 4, name: "Front Right", led: glowRed},
                {x: -1.2, z: 1.2, rotY: -3 * Math.PI / 4, name: "Front Left", led: glowRed},
                {x: -1.2, z: -1.2, rotY: 3 * Math.PI / 4, name: "Rear Left", led: glowGreen},
                {x: 1.2, z: -1.2, rotY: Math.PI / 4, name: "Rear Right", led: glowGreen}
            ];

            positions.forEach((pos, i) => {
                // Support Arm
                primitives.push({
                    "type": "box", 
                    "position": [pos.x * 0.5, 0, pos.z * 0.5], 
                    "scale": [1.6, 0.12, 0.2], 
                    "rotation": [0, pos.rotY, 0], 
                    "color": armColor,
                    "metadata": createMetadata(`arm_${i}`, `${pos.name} Arm`, "arm", "Structural", [pos.x, 0, pos.z], 2)
                });

                // Motor Housing
                primitives.push({
                    "type": "cylinder", 
                    "position": [pos.x, 0.15, pos.z], 
                    "scale": [0.35, 0.2, 0.35], 
                    "rotation": [0, 0, 0],
                    "color": motorColor,
                    "metadata": createMetadata(`motor_${i}`, `${pos.name} Motor`, "motor", "Propulsion", [pos.x, 0.5, pos.z], 3)
                });

                // Landing Peg (under motor)
                primitives.push({
                    "type": "cylinder", 
                    "position": [pos.x, -0.2, pos.z], 
                    "scale": [0.06, 0.4, 0.06], 
                    "rotation": [0, 0, 0],
                    "color": "#111827",
                    "metadata": createMetadata(`leg_${i}`, `${pos.name} Leg`, "gear", "Structural", [pos.x, -1, pos.z], 2)
                });

                // LED Ring Light under motor
                primitives.push({
                    "type": "torus", 
                    "position": [pos.x, -0.05, pos.z], 
                    "scale": [0.3, 0.3, 0.3], 
                    "rotation": [1.57, 0, 0],
                    "color": pos.led,
                    "metadata": createMetadata(`led_${i}`, `${pos.name} LED`, "light", "Electronics", [pos.x, -1, pos.z], 1.5)
                });

                // Propellers (Dual-blade)
                const propRot = (i % 2 === 0 ? 0.5 : -0.5); 
                primitives.push({
                    "type": "box", 
                    "position": [pos.x, 0.3, pos.z], 
                    "scale": [2.2, 0.02, 0.15], 
                    "rotation": [0, propRot, 0], 
                    "color": propColor,
                    "metadata": createMetadata(`prop_${i}`, `${pos.name} Propeller`, "propeller", "Propulsion", [pos.x, 1, pos.z], 4)
                });
                
                // Spinner cap
                primitives.push({
                    "type": "cylinder", 
                    "position": [pos.x, 0.32, pos.z], 
                    "scale": [0.1, 0.05, 0.1], 
                    "rotation": [0, 0, 0],
                    "color": "#111827",
                    "metadata": createMetadata(`nut_${i}`, `${pos.name} Spinner`, "cap", "Propulsion", [pos.x, 1.2, pos.z], 4.5)
                });
            });

            return primitives;
        }
    },
    AIR: {
        pattern: /airplane|plane|aircraft|flight/i,
        generate: () => {
            const primitives = [];
            const bodyColor = "#F8FAFC"; 
            const wingColor = "#E2E8F0"; 
            const detailColor = "#334155";
            const engineColor = "#94A3B8";
            const glassColor = "#0EA5E9";

            // Fuselage (Length 10, Diameter 1.5 -> Radius 0.75)
            primitives.push({"type": "capsule", "position": [0, 0, 0], "scale": [1.5, 10, 1.5], "rotation": [1.57, 0, 0], "color": bodyColor, "metadata": createMetadata("fuselage", "Main Fuselage", "body", "Fuselage", [0, 0, 0], 0)});
            
            // Cockpit Window
            primitives.push({"type": "box", "position": [0, 0.6, 4.0], "scale": [0.8, 0.4, 1.2], "rotation": [0.3, 0, 0], "color": glassColor, "metadata": createMetadata("cockpit", "Cockpit Glass", "glass", "Fuselage", [0, 1, 1], 2)});
            
            // Passenger Windows (Flush with radius 0.75)
            for (let i = -2; i <= 2; i += 0.8) {
                primitives.push({"type": "box", "position": [0.72, 0.2, i], "scale": [0.1, 0.25, 0.35], "color": glassColor, "metadata": createMetadata(`win_r_${i}`, "Window", "glass", "Fuselage", [1, 0, 0], 2)});
                primitives.push({"type": "box", "position": [-0.72, 0.2, i], "scale": [0.1, 0.25, 0.35], "color": glassColor, "metadata": createMetadata(`win_l_${i}`, "Window", "glass", "Fuselage", [-1, 0, 0], 2)});
            }
            
            // Main Wings (Intersecting center to guarantee no floating gap, swept BACK)
            primitives.push({"type": "box", "position": [2.5, -0.1, -0.5], "scale": [5.0, 0.1, 1.8], "rotation": [0, 0.3, 0], "color": wingColor, "metadata": createMetadata("wing_r", "Right Main Wing", "wing", "Structural", [1, 0, 0], 4)});
            primitives.push({"type": "box", "position": [-2.5, -0.1, -0.5], "scale": [5.0, 0.1, 1.8], "rotation": [0, -0.3, 0], "color": wingColor, "metadata": createMetadata("wing_l", "Left Main Wing", "wing", "Structural", [-1, 0, 0], 4)});
            
            // Winglets (Tips of the wings)
            primitives.push({"type": "box", "position": [4.9, 0.4, -1.25], "scale": [0.05, 1.2, 0.8], "rotation": [0.2, 0.3, 0], "color": detailColor, "metadata": createMetadata("winglet_r", "Right Winglet", "wing", "Structural", [1, 1, 0], 5)});
            primitives.push({"type": "box", "position": [-4.9, 0.4, -1.25], "scale": [0.05, 1.2, 0.8], "rotation": [0.2, -0.3, 0], "color": detailColor, "metadata": createMetadata("winglet_l", "Left Winglet", "wing", "Structural", [-1, 1, 0], 5)});

            // Engines (Under wings)
            primitives.push({"type": "cylinder", "position": [1.8, -0.6, -0.2], "scale": [0.8, 2.0, 0.8], "rotation": [1.57, 0, 0], "color": engineColor, "metadata": createMetadata("engine_r", "Right Jet Turbine", "engine", "Propulsion", [1, -1, 0], 5)});
            primitives.push({"type": "cylinder", "position": [-1.8, -0.6, -0.2], "scale": [0.8, 2.0, 0.8], "rotation": [1.57, 0, 0], "color": engineColor, "metadata": createMetadata("engine_l", "Left Jet Turbine", "engine", "Propulsion", [-1, -1, 0], 5)});
            
            // Engine Fans (Front of turbine)
            primitives.push({"type": "cylinder", "position": [1.8, -0.6, 0.81], "scale": [0.75, 0.05, 0.75], "rotation": [1.57, 0, 0], "color": "#111827", "metadata": createMetadata("fan_r", "Right Engine Fan", "engine", "Propulsion", [1, -1, 1], 6)});
            primitives.push({"type": "cylinder", "position": [-1.8, -0.6, 0.81], "scale": [0.75, 0.05, 0.75], "rotation": [1.57, 0, 0], "color": "#111827", "metadata": createMetadata("fan_l", "Left Engine Fan", "engine", "Propulsion", [-1, -1, 1], 6)});

            // Tail Assembly (Rear is -Z)
            primitives.push({"type": "box", "position": [0, 1.4, -4.2], "scale": [0.1, 2.0, 1.5], "rotation": [-0.3, 0, 0], "color": detailColor, "metadata": createMetadata("v_stab", "Vertical Stabilizer", "tail", "Structural", [0, 1, -1], 3)});
            primitives.push({"type": "box", "position": [1.2, 0.3, -4.2], "scale": [2.5, 0.05, 1.0], "rotation": [0, 0.3, 0], "color": wingColor, "metadata": createMetadata("h_stab_r", "Right Horizontal Stab", "tail", "Structural", [1, 0.5, -1], 4)});
            primitives.push({"type": "box", "position": [-1.2, 0.3, -4.2], "scale": [2.5, 0.05, 1.0], "rotation": [0, -0.3, 0], "color": wingColor, "metadata": createMetadata("h_stab_l", "Left Horizontal Stab", "tail", "Structural", [-1, 0.5, -1], 4)});

            return primitives;
        }
    },
    CAR: {
        pattern: /car|vehicle|auto|sports|sedan/i,
        generate: () => {
            const primitives = [];
            const bodyColor = "#EF4444"; 
            const tireColor = "#111827"; 
            const rimColor = "#CBD5E1"; 
            const glassColor = "#0EA5E9"; 
            const grillColor = "#1E293B"; 

            primitives.push({"type": "box", "position": [0, 0.6, 0], "scale": [2.6, 0.8, 6.0], "color": bodyColor, "metadata": createMetadata("chassis", "Lower Chassis", "body", "Chassis", [0, -1, 0], 0)});
            primitives.push({"type": "sphere", "position": [0, 1.4, -0.5], "scale": [2.2, 0.8, 2.5], "color": bodyColor, "metadata": createMetadata("cabin_roof", "Cabin Roof", "body", "Chassis", [0, 1, 0], 1)});
            
            primitives.push({"type": "box", "position": [0, 1.4, 1.1], "scale": [2.0, 0.6, 1.2], "rotation": [0.6, 0, 0], "color": glassColor, "metadata": createMetadata("windshield", "Windshield", "glass", "Chassis", [0, 1, 1], 3)});
            primitives.push({"type": "box", "position": [0, 1.4, -2.1], "scale": [1.9, 0.5, 1.0], "rotation": [-0.5, 0, 0], "color": glassColor, "metadata": createMetadata("rear_window", "Rear Window", "glass", "Chassis", [0, 1, -1], 3)});
            primitives.push({"type": "box", "position": [1.1, 1.3, -0.5], "scale": [0.2, 0.5, 2.0], "color": glassColor, "metadata": createMetadata("window_l", "Left Window", "glass", "Chassis", [1, 1, 0], 3)});
            primitives.push({"type": "box", "position": [-1.1, 1.3, -0.5], "scale": [0.2, 0.5, 2.0], "color": glassColor, "metadata": createMetadata("window_r", "Right Window", "glass", "Chassis", [-1, 1, 0], 3)});

            primitives.push({"type": "box", "position": [0, 0.6, 3.05], "scale": [1.8, 0.4, 0.1], "color": grillColor, "metadata": createMetadata("grill", "Front Grill", "grill", "Chassis", [0, 0, 1], 2)});

            primitives.push({"type": "box", "position": [1.0, 0.8, 3.0], "scale": [0.6, 0.2, 0.2], "rotation": [0, 0.2, 0], "color": "#FDE047", "metadata": createMetadata("headlight_l", "Left Headlight", "light", "Electronics", [1, 0, 1], 2)});
            primitives.push({"type": "box", "position": [-1.0, 0.8, 3.0], "scale": [0.6, 0.2, 0.2], "rotation": [0, -0.2, 0], "color": "#FDE047", "metadata": createMetadata("headlight_r", "Right Headlight", "light", "Electronics", [-1, 0, 1], 2)});
            primitives.push({"type": "box", "position": [0, 0.8, -3.0], "scale": [2.4, 0.2, 0.1], "color": "#EF4444", "metadata": createMetadata("taillight", "Rear Tail Light Strip", "light", "Electronics", [0, 0, -1], 2)});

            primitives.push({"type": "box", "position": [0, 1.2, -2.8], "scale": [2.4, 0.1, 0.5], "rotation": [0.1, 0, 0], "color": "#111827", "metadata": createMetadata("spoiler", "Rear Spoiler", "body", "Aerodynamics", [0, 1, -1], 4)});
            primitives.push({"type": "box", "position": [0.8, 1.0, -2.8], "scale": [0.1, 0.3, 0.4], "color": "#111827", "metadata": createMetadata("spoiler_mount_l", "Spoiler Mount", "body", "Aerodynamics", [1, 1, -1], 3)});
            primitives.push({"type": "box", "position": [-0.8, 1.0, -2.8], "scale": [0.1, 0.3, 0.4], "color": "#111827", "metadata": createMetadata("spoiler_mount_r", "Spoiler Mount", "body", "Aerodynamics", [-1, 1, -1], 3)});

            const wheels = [[1.4, 2.0, "Front Left"], [-1.4, 2.0, "Front Right"], [1.4, -1.8, "Rear Left"], [-1.4, -1.8, "Rear Right"]];
            wheels.forEach((w, i) => {
                primitives.push({"type": "torus", "position": [w[0], 0.3, w[1]], "scale": [1.4, 1.4, 1.4], "rotation": [0, 1.57, 0], "color": tireColor, "metadata": createMetadata(`tire_${i}`, `${w[2]} Tire`, "wheel", "Suspension", [w[0], 0, w[1]], 5)});
                primitives.push({"type": "cylinder", "position": [w[0] * 1.05, 0.3, w[1]], "scale": [0.8, 0.2, 0.8], "rotation": [0, 0, 1.57], "color": rimColor, "metadata": createMetadata(`rim_${i}`, `${w[2]} Rim`, "wheel", "Suspension", [w[0]*1.2, 0, w[1]], 6)});
            });

            return primitives;
        }
    },
    HAMMER: {
        pattern: /hammer|mallet|sledge/i,
        generate: () => {
            const primitives = [];
            primitives.push({"type": "cylinder", "position": [0, -1.0, 0], "scale": [0.35, 3.5, 0.35], "color": "#8B4513", "metadata": createMetadata("handle", "Hickory Handle", "handle", "Structural", [0, -1, 0], 2)});
            primitives.push({"type": "cylinder", "position": [0, -2.5, 0], "scale": [0.38, 1.5, 0.38], "color": "#1F2937", "metadata": createMetadata("grip", "Rubber Grip", "handle", "Structural", [0, -1.5, 0], 3)});
            primitives.push({"type": "cylinder", "position": [0, -3.2, 0], "scale": [0.45, 0.2, 0.45], "color": "#111827", "metadata": createMetadata("pommel", "Grip Base", "handle", "Structural", [0, -2, 0], 4)});
            primitives.push({"type": "box", "position": [0, 1.2, 0], "scale": [2.2, 0.8, 0.8], "color": "#475569", "metadata": createMetadata("head", "Steel Forged Head", "head", "Head", [0, 1, 0], 1)});
            primitives.push({"type": "cylinder", "position": [1.1, 1.2, 0], "scale": [0.9, 0.3, 0.9], "rotation": [0, 0, 1.57], "color": "#94A3B8", "metadata": createMetadata("face", "Striking Face", "head", "Head", [1, 1, 0], 2)});
            primitives.push({"type": "box", "position": [-1.0, 1.4, 0], "scale": [1.2, 0.15, 0.7], "rotation": [0, 0, 0.5], "color": "#475569", "metadata": createMetadata("claw1", "Upper Claw", "head", "Head", [-1, 1, 0], 2)});
            primitives.push({"type": "box", "position": [-1.0, 1.0, 0], "scale": [1.2, 0.15, 0.7], "rotation": [0, 0, -0.5], "color": "#475569", "metadata": createMetadata("claw2", "Lower Claw", "head", "Head", [-1, 1, 0], 2)});
            return primitives;
        }
    },
    HYDRONE: {
        pattern: /hydro|hydrone|underwater drone|submersible/i,
        generate: () => {
            const primitives = [];
            const chassisColor = "#1E293B";
            const motorColor = "#334155";
            const propColor = "#0EA5E9";
            const glowColor = "#38BDF8";

            primitives.push({"type": "sphere", "position": [0, 0, 0], "scale": [2, 2, 2], "color": chassisColor, "metadata": createMetadata("hull", "Pressure Hull", "body", "Structural", [0,0,0], 0)});
            primitives.push({"type": "cylinder", "position": [0, 0, 0], "scale": [2.2, 0.4, 2.2], "color": motorColor, "metadata": createMetadata("ring", "Outer Ring", "body", "Structural", [0,1,0], 2)}); 
            primitives.push({"type": "sphere", "position": [0, 0.8, 1.2], "scale": [0.6, 0.6, 0.6], "color": "#000", "metadata": createMetadata("dome", "Sensor Dome", "sensor", "Electronics", [0, 0.5, 1], 3)}); 
            primitives.push({"type": "sphere", "position": [0, 0.8, 1.4], "scale": [0.2, 0.2, 0.2], "color": glowColor, "metadata": createMetadata("sensor", "Internal Sensor", "sensor", "Electronics", [0, 0.5, 1.5], 4, true)}); 
            
            const angles = [0.78, 2.35, 3.92, 5.49]; 
            angles.forEach((angle, i) => {
                const x = Math.cos(angle) * 2.5;
                const z = Math.sin(angle) * 2.5;
                primitives.push({"type": "cylinder", "position": [x * 0.7, 0, z * 0.7], "scale": [0.4, 0.2, 1.5], "rotation": [0, -angle, 0], "color": motorColor, "metadata": createMetadata(`strut_${i}`, `Strut ${i}`, "arm", "Structural", [x, 0, z], 2)});
                primitives.push({"type": "cylinder", "position": [x, 0, z], "scale": [0.8, 0.6, 0.8], "color": motorColor, "metadata": createMetadata(`thruster_${i}`, `Thruster ${i}`, "motor", "Propulsion", [x, 0, z], 3)});
                primitives.push({"type": "box", "position": [x, 0.4, z], "scale": [1.5, 0.05, 0.2], "rotation": [0.2, angle, 0], "color": propColor, "metadata": createMetadata(`blade1_${i}`, `Blade A ${i}`, "propeller", "Propulsion", [x, 0.5, z], 4)});
                primitives.push({"type": "box", "position": [x, 0.4, z], "scale": [1.5, 0.05, 0.2], "rotation": [0.2, angle + 1.57, 0], "color": propColor, "metadata": createMetadata(`blade2_${i}`, `Blade B ${i}`, "propeller", "Propulsion", [x, 0.5, z], 4)});
            });

            primitives.push({"type": "box", "position": [0, -1.2, -1.5], "scale": [0.1, 1, 1], "rotation": [0.5, 0, 0], "color": motorColor, "metadata": createMetadata("fin", "Stabilizer Fin", "fin", "Structural", [0, -1, -1], 3)}); 
            return primitives;
        }
    },
    TOOL: {
        pattern: /tool|wrench|screwdriver|pliers/i,
        generate: () => {
            const primitives = [];
            primitives.push({"type": "cylinder", "position": [0, -1, 0], "scale": [0.4, 3, 0.4], "color": "#94A3B8", "metadata": createMetadata("handle", "Handle", "handle", "Structural", [0, -1, 0], 2)}); 
            primitives.push({"type": "box", "position": [0, -2, 0], "scale": [0.6, 1.5, 0.6], "color": "#EF4444", "metadata": createMetadata("grip", "Grip", "handle", "Structural", [0, -2, 0], 3)}); 
            primitives.push({"type": "box", "position": [0, 1, 0], "scale": [0.8, 0.8, 0.4], "color": "#475569", "metadata": createMetadata("head", "Head", "head", "Head", [0, 1, 0], 2)}); 
            return primitives;
        }
    },
    BED: {
        pattern: /bed|mattress|sleeping/i,
        generate: () => {
            const primitives = [];
            primitives.push({"type": "box", "position": [0, 0.5, 0], "scale": [4, 0.4, 6], "color": "#8B4513", "metadata": createMetadata("frame", "Bed Frame", "body", "Structural", [0,-1,0], 1)});
            primitives.push({"type": "box", "position": [0, 0.9, 0], "scale": [3.8, 0.6, 5.8], "color": "#F8FAFC", "metadata": createMetadata("mattress", "Mattress", "cushion", "Bedding", [0,1,0], 2)});
            primitives.push({"type": "box", "position": [-1, 1.3, -2.2], "scale": [1.5, 0.3, 1], "color": "#E2E8F0", "metadata": createMetadata("pillow_l", "Left Pillow", "cushion", "Bedding", [-1,2,-1], 3)});
            primitives.push({"type": "box", "position": [1, 1.3, -2.2], "scale": [1.5, 0.3, 1], "color": "#E2E8F0", "metadata": createMetadata("pillow_r", "Right Pillow", "cushion", "Bedding", [1,2,-1], 3)});
            const legs = [[1.8, -2.8], [-1.8, -2.8], [1.8, 2.8], [-1.8, 2.8]];
            legs.forEach(([x, z], i) => primitives.push({"type": "cylinder", "position": [x, 0.2, z], "scale": [0.3, 0.6, 0.3], "color": "#8B4513", "metadata": createMetadata(`leg_${i}`, "Leg", "leg", "Structural", [x, -1, z], 2)}));
            return primitives;
        }
    },
    BENCH: {
        pattern: /bench|park bench|seating/i,
        generate: () => {
            const primitives = [];
            primitives.push({"type": "box", "position": [0, 1, 0], "scale": [5, 0.2, 1.5], "color": "#D2691E", "metadata": createMetadata("seat", "Seat Wood", "body", "Structural", [0,1,0], 1)});
            primitives.push({"type": "box", "position": [0, 1.8, -0.7], "scale": [5, 1, 0.2], "rotation": [0.2, 0, 0], "color": "#D2691E", "metadata": createMetadata("backrest", "Backrest", "body", "Structural", [0,2,-1], 2)});
            const legs = [[-2.2, 0], [2.2, 0]];
            legs.forEach(([x, z], i) => {
                primitives.push({"type": "box", "position": [x, 0.5, z], "scale": [0.2, 1, 1.4], "color": "#111827", "metadata": createMetadata(`leg_${i}`, "Iron Leg", "leg", "Structural", [x, -1, 0], 2)});
            });
            return primitives;
        }
    },
    BOTTLE: {
        pattern: /bottle|flask|drink/i,
        generate: () => {
            const primitives = [];
            primitives.push({"type": "cylinder", "position": [0, 1.0, 0], "scale": [1.5, 3, 1.5], "color": "#0EA5E9", "metadata": createMetadata("body", "Bottle Body", "body", "Vessel", [0,0,0], 0, true)});
            primitives.push({"type": "cylinder", "position": [0, 1.0, 0], "scale": [1.52, 1.2, 1.52], "color": "#F8FAFC", "metadata": createMetadata("label", "Paper Label", "label", "Vessel", [0,0,0], 0, true)});
            primitives.push({"type": "cone", "position": [0, 2.8, 0], "scale": [1.5, 1.5, 1.5], "color": "#0EA5E9", "metadata": createMetadata("neck", "Bottle Neck", "body", "Vessel", [0,1,0], 1, true)});
            primitives.push({"type": "cylinder", "position": [0, 3.8, 0], "scale": [0.5, 0.6, 0.5], "color": "#0EA5E9", "metadata": createMetadata("spout", "Spout", "body", "Vessel", [0,1.5,0], 2, true)});
            primitives.push({"type": "cylinder", "position": [0, 4.1, 0], "scale": [0.55, 0.3, 0.55], "color": "#1E293B", "metadata": createMetadata("cap", "Twist Cap", "cap", "Closure", [0,2,0], 3)});
            return primitives;
        }
    },
    BOWL: {
        pattern: /bowl|dish/i,
        generate: () => {
            const primitives = [];
            primitives.push({"type": "sphere", "position": [0, 1, 0], "scale": [2, 1, 2], "color": "#F8FAFC", "metadata": createMetadata("bowl", "Main Bowl", "body", "Vessel", [0,0,0], 0, true)});
            primitives.push({"type": "cylinder", "position": [0, 0.2, 0], "scale": [1, 0.4, 1], "color": "#E2E8F0", "metadata": createMetadata("base", "Base Ring", "base", "Structural", [0,-1,0], 1)});
            return primitives;
        }
    },
    CHAIR: {
        pattern: /chair|seat/i,
        generate: () => {
            const primitives = [];
            primitives.push({"type": "box", "position": [0, 1.5, 0], "scale": [2, 0.2, 2], "color": "#D2691E", "metadata": createMetadata("seat", "Seat", "body", "Structural", [0,1,0], 1)});
            primitives.push({"type": "box", "position": [0, 2.8, -0.9], "scale": [2, 2, 0.2], "rotation": [0.1, 0, 0], "color": "#D2691E", "metadata": createMetadata("back", "Backrest", "body", "Structural", [0,2,-1], 2)});
            const legs = [[0.8, 0.8], [-0.8, 0.8], [0.8, -0.8], [-0.8, -0.8]];
            legs.forEach(([x, z], i) => primitives.push({"type": "cylinder", "position": [x, 0.75, z], "scale": [0.15, 1.5, 0.15], "color": "#8B4513", "metadata": createMetadata(`leg_${i}`, "Leg", "leg", "Structural", [x, -1, z], 2)}));
            return primitives;
        }
    },
    CUP: {
        pattern: /cup|mug|coffee/i,
        generate: () => {
            const primitives = [];
            primitives.push({"type": "cylinder", "position": [0, 1, 0], "scale": [1.2, 2, 1.2], "color": "#F8FAFC", "metadata": createMetadata("cup", "Cup Body", "body", "Vessel", [0,0,0], 0, true)});
            primitives.push({"type": "torus", "position": [1.2, 1, 0], "scale": [0.6, 0.6, 0.6], "rotation": [1.57, 0, 0], "color": "#F8FAFC", "metadata": createMetadata("handle", "Handle", "handle", "Structural", [1,0,0], 2)});
            return primitives;
        }
    },
    GUITAR: {
        pattern: /guitar|acoustic|electric/i,
        generate: () => {
            const primitives = [];
            primitives.push({"type": "box", "position": [0, 0, 0], "scale": [2, 0.4, 3], "color": "#8B4513", "metadata": createMetadata("body", "Guitar Body", "body", "Instrument", [0,0,0], 0)});
            primitives.push({"type": "cylinder", "position": [0, 0, -3], "scale": [0.3, 3, 0.15], "rotation": [1.57, 0, 0], "color": "#D2691E", "metadata": createMetadata("neck", "Neck", "neck", "Instrument", [0,0,-1], 2)});
            primitives.push({"type": "box", "position": [0, 0, -4.8], "scale": [0.5, 0.2, 1], "color": "#8B4513", "metadata": createMetadata("head", "Headstock", "head", "Instrument", [0,0,-2], 3)});
            primitives.push({"type": "box", "position": [0, 0.25, 1], "scale": [1, 0.1, 0.2], "color": "#111827", "metadata": createMetadata("bridge", "Bridge", "bridge", "Hardware", [0,1,1], 2)});
            return primitives;
        }
    },
    LAMP: {
        pattern: /lamp|light|desk lamp/i,
        generate: () => {
            const primitives = [];
            primitives.push({"type": "cylinder", "position": [0, 0.2, 0], "scale": [1.5, 0.4, 1.5], "color": "#1E293B", "metadata": createMetadata("base", "Lamp Base", "base", "Structural", [0,-1,0], 1)});
            primitives.push({"type": "cylinder", "position": [0, 2, 0], "scale": [0.1, 3.6, 0.1], "color": "#94A3B8", "metadata": createMetadata("pole", "Main Pole", "pole", "Structural", [0,0,0], 0)});
            primitives.push({"type": "cone", "position": [0, 4.2, 0], "scale": [1.8, 1.5, 1.8], "color": "#F8FAFC", "metadata": createMetadata("shade", "Lamp Shade", "shade", "Housing", [0,1,0], 2, true)});
            primitives.push({"type": "sphere", "position": [0, 3.8, 0], "scale": [0.4, 0.4, 0.4], "color": "#FEF08A", "metadata": createMetadata("bulb", "Light Bulb", "light", "Electronics", [0,-1,0], 1, true)});
            return primitives;
        }
    },
    BIKE: {
        pattern: /bike|bicycle|motorcycle/i,
        generate: () => {
            const primitives = [];
            const frameColor = "#22C55E"; 
            const tireColor = "#111827"; 
            const rimColor = "#94A3B8"; 
            const seatColor = "#1E293B"; 

            primitives.push({"type": "torus", "position": [3.5, 0, 0], "scale": [3, 3, 3], "rotation": [0, 1.57, 0], "color": tireColor, "metadata": createMetadata("wheel_f", "Front Tire", "wheel", "Chassis", [1, 0, 0], 5)});
            primitives.push({"type": "torus", "position": [-3.5, 0, 0], "scale": [3, 3, 3], "rotation": [0, 1.57, 0], "color": tireColor, "metadata": createMetadata("wheel_r", "Rear Tire", "wheel", "Chassis", [-1, 0, 0], 5)});
            
            primitives.push({"type": "cylinder", "position": [3.5, 0, 0], "scale": [0.1, 5.5, 0.1], "rotation": [0, 0, 0], "color": rimColor, "metadata": createMetadata("spoke_f1", "Front Spokes", "wheel", "Chassis", [1, 0, 0], 5)});
            primitives.push({"type": "cylinder", "position": [3.5, 0, 0], "scale": [0.1, 5.5, 0.1], "rotation": [1.57, 0, 0], "color": rimColor, "metadata": createMetadata("spoke_f2", "Front Spokes", "wheel", "Chassis", [1, 0, 0], 5)});
            primitives.push({"type": "cylinder", "position": [-3.5, 0, 0], "scale": [0.1, 5.5, 0.1], "rotation": [0, 0, 0], "color": rimColor, "metadata": createMetadata("spoke_r1", "Rear Spokes", "wheel", "Chassis", [-1, 0, 0], 5)});
            primitives.push({"type": "cylinder", "position": [-3.5, 0, 0], "scale": [0.1, 5.5, 0.1], "rotation": [1.57, 0, 0], "color": rimColor, "metadata": createMetadata("spoke_r2", "Rear Spokes", "wheel", "Chassis", [-1, 0, 0], 5)});

            primitives.push({"type": "cylinder", "position": [0, 1.8, 0], "scale": [0.25, 4.0, 0.25], "rotation": [0, 0, 1.57], "color": frameColor, "metadata": createMetadata("frame_top", "Top Tube", "frame", "Frame", [0, 1, 0], 2)});
            primitives.push({"type": "cylinder", "position": [-1.5, 0.8, 0], "scale": [0.25, 3.5, 0.25], "rotation": [0, 0, -0.3], "color": frameColor, "metadata": createMetadata("frame_seat", "Seat Tube", "frame", "Frame", [-0.5, 0.5, 0], 3)});
            primitives.push({"type": "cylinder", "position": [1.8, 1.8, 0], "scale": [0.3, 1.2, 0.3], "rotation": [0, 0, 0.3], "color": frameColor, "metadata": createMetadata("frame_head", "Head Tube", "frame", "Frame", [0.5, 0.5, 0], 3)});
            primitives.push({"type": "cylinder", "position": [0.5, 0.2, 0], "scale": [0.3, 4.2, 0.3], "rotation": [0, 0, 1.0], "color": frameColor, "metadata": createMetadata("frame_down", "Down Tube", "frame", "Frame", [0, -0.5, 0], 3)});
            
            primitives.push({"type": "cylinder", "position": [2.6, 0.8, 0.3], "scale": [0.15, 3.0, 0.15], "rotation": [0, 0, 0.3], "color": rimColor, "metadata": createMetadata("fork_f_r", "Front Fork Right", "frame", "Frame", [1, 0.5, 1], 4)});
            primitives.push({"type": "cylinder", "position": [2.6, 0.8, -0.3], "scale": [0.15, 3.0, 0.15], "rotation": [0, 0, 0.3], "color": rimColor, "metadata": createMetadata("fork_f_l", "Front Fork Left", "frame", "Frame", [1, 0.5, -1], 4)});
            primitives.push({"type": "cylinder", "position": [-2.2, -0.5, 0.3], "scale": [0.15, 2.5, 0.15], "rotation": [0, 0, 1.57], "color": frameColor, "metadata": createMetadata("fork_r_r", "Rear Chainstay Right", "frame", "Frame", [-1, -0.5, 1], 4)});
            primitives.push({"type": "cylinder", "position": [-2.2, -0.5, -0.3], "scale": [0.15, 2.5, 0.15], "rotation": [0, 0, 1.57], "color": frameColor, "metadata": createMetadata("fork_r_l", "Rear Chainstay Left", "frame", "Frame", [-1, -0.5, -1], 4)});

            primitives.push({"type": "cylinder", "position": [1.5, 3.0, 0], "scale": [0.15, 2.5, 0.15], "rotation": [1.57, 0, 0], "color": rimColor, "metadata": createMetadata("handlebars", "Handlebars", "control", "Controls", [1, 1, 0], 4)});
            primitives.push({"type": "box", "position": [-2.0, 2.8, 0], "scale": [1.2, 0.3, 0.6], "rotation": [0, 0, 0], "color": seatColor, "metadata": createMetadata("seat", "Saddle", "seat", "Controls", [-1, 1, 0], 4)});

            primitives.push({"type": "cylinder", "position": [-1.0, -0.5, 0], "scale": [0.5, 0.2, 0.5], "rotation": [1.57, 0, 0], "color": rimColor, "metadata": createMetadata("crank", "Crankset", "gear", "Controls", [0, -1, 0], 5)});
            primitives.push({"type": "box", "position": [-1.0, -1.0, 0.5], "scale": [0.4, 0.1, 0.3], "color": seatColor, "metadata": createMetadata("pedal_r", "Right Pedal", "gear", "Controls", [0, -1, 1], 6)});
            primitives.push({"type": "box", "position": [-1.0, 0.0, -0.5], "scale": [0.4, 0.1, 0.3], "color": seatColor, "metadata": createMetadata("pedal_l", "Left Pedal", "gear", "Controls", [0, 1, -1], 6)});

            return primitives;
        }
    },
    BOLT: {
        pattern: /bolt|screw/i,
        generate: () => {
            const primitives = [];
            const metalColor = "#CBD5E1";

            // Head (thick cylinder)
            primitives.push({"type": "cylinder", "position": [0, 2, 0], "scale": [1.5, 1, 1.5], "rotation": [0, 0, 0], "color": metalColor, "metadata": createMetadata("head", "Bolt Head", "head", "Fastener", [0, 1, 0], 1)});
            // Shaft (long cylinder)
            primitives.push({"type": "cylinder", "position": [0, -1, 0], "scale": [0.6, 5, 0.6], "rotation": [0, 0, 0], "color": metalColor, "metadata": createMetadata("shaft", "Threaded Shaft", "shaft", "Fastener", [0, -1, 0], 0)});
            
            // Threads (multiple thin torus rings)
            for(let i=0; i<6; i++) {
                primitives.push({"type": "torus", "position": [0, 1 - i*0.8, 0], "scale": [1.3, 1.3, 1.3], "rotation": [1.57, 0, 0], "color": "#94A3B8", "metadata": createMetadata("thread_"+i, "Thread", "thread", "Fastener", [0, -1, 0], 2)});
            }

            return primitives;
        }
    },
    CAR: {
        pattern: /car|auto|vehicle|sedan/i,
        generate: () => {
            const primitives = [];
            const bodyColor = "#3B82F6";
            const tireColor = "#111827";
            const glassColor = "#38BDF8";

            // BODY
            primitives.push({"type": "box", "position": [0, 0.5, 0], "scale": [8, 1.5, 3.5], "rotation": [0, 0, 0], "color": bodyColor, "metadata": createMetadata("chassis", "Lower Chassis", "body", "Chassis", [0, -1, 0], 0)});
            primitives.push({"type": "box", "position": [-0.5, 2, 0], "scale": [4.5, 1.5, 3], "rotation": [0, 0, 0], "color": bodyColor, "metadata": createMetadata("cabin", "Cabin", "body", "Chassis", [0, 1, 0], 1)});
            
            // WINDOWS
            primitives.push({"type": "box", "position": [1.8, 2, 0], "scale": [0.1, 1.4, 2.8], "rotation": [0, 0, -0.4], "color": glassColor, "metadata": createMetadata("windshield", "Windshield", "glass", "Chassis", [1, 1, 0], 3)});
            primitives.push({"type": "box", "position": [-2.8, 2, 0], "scale": [0.1, 1.4, 2.8], "rotation": [0, 0, 0.4], "color": glassColor, "metadata": createMetadata("rear_window", "Rear Window", "glass", "Chassis", [-1, 1, 0], 3)});

            // WHEELS (Torus)
            primitives.push({"type": "torus", "position": [2.5, -0.2, 1.8], "scale": [2, 2, 2], "rotation": [0, 0, 0], "color": tireColor, "metadata": createMetadata("wheel_fl", "Front Left Wheel", "wheel", "Suspension", [1, 0, 1], 5)});
            primitives.push({"type": "torus", "position": [2.5, -0.2, -1.8], "scale": [2, 2, 2], "rotation": [0, 0, 0], "color": tireColor, "metadata": createMetadata("wheel_fr", "Front Right Wheel", "wheel", "Suspension", [1, 0, -1], 5)});
            primitives.push({"type": "torus", "position": [-2.5, -0.2, 1.8], "scale": [2, 2, 2], "rotation": [0, 0, 0], "color": tireColor, "metadata": createMetadata("wheel_rl", "Rear Left Wheel", "wheel", "Suspension", [-1, 0, 1], 5)});
            primitives.push({"type": "torus", "position": [-2.5, -0.2, -1.8], "scale": [2, 2, 2], "rotation": [0, 0, 0], "color": tireColor, "metadata": createMetadata("wheel_rr", "Rear Right Wheel", "wheel", "Suspension", [-1, 0, -1], 5)});

            return primitives;
        }
    },
    MASK: {
        pattern: /mask|face mask/i,
        generate: () => {
            const primitives = [];
            const maskColor = "#F1F5F9";
            
            // Face Piece (Sphere scaled flat)
            primitives.push({"type": "sphere", "position": [0, 0, 0], "scale": [2.5, 3.5, 1], "rotation": [0, 0, 0], "color": maskColor, "metadata": createMetadata("face", "Face Plate", "body", "Mask", [0, 0, 1], 0)});
            
            // Ear Loops (Torus)
            primitives.push({"type": "torus", "position": [2.5, 0, 0], "scale": [2.5, 2.5, 2.5], "rotation": [0, 1.57, 0], "color": "#94A3B8", "metadata": createMetadata("strap_r", "Right Strap", "strap", "Mask", [1, 0, -1], 2)});
            primitives.push({"type": "torus", "position": [-2.5, 0, 0], "scale": [2.5, 2.5, 2.5], "rotation": [0, 1.57, 0], "color": "#94A3B8", "metadata": createMetadata("strap_l", "Left Strap", "strap", "Mask", [-1, 0, -1], 2)});

            return primitives;
        }
    },
    NUT: {
        pattern: /nut|hex nut/i,
        generate: () => {
            const primitives = [];
            const metalColor = "#94A3B8";

            // Hex Nut simulated using a thick stretched Torus
            primitives.push({"type": "torus", "position": [0, 0, 0], "scale": [3, 3, 15], "rotation": [1.57, 0, 0], "color": metalColor, "metadata": createMetadata("nut_body", "Nut Body", "body", "Fastener", [0, 1, 0], 0)});

            return primitives;
        }
    },
    TAP: {
        pattern: /tap|faucet/i,
        generate: () => {
            const primitives = [];
            const metalColor = "#E2E8F0"; 
            
            primitives.push({"type": "cylinder", "position": [0, 1.5, 0], "scale": [0.8, 3, 0.8], "rotation": [0, 0, 0], "color": metalColor, "metadata": createMetadata("base", "Base Pipe", "pipe", "Faucet", [0, -1, 0], 0)});
            primitives.push({"type": "cylinder", "position": [1.5, 3.2, 0], "scale": [0.6, 3.5, 0.6], "rotation": [0, 0, 1.57], "color": metalColor, "metadata": createMetadata("spout_h", "Spout Arm", "pipe", "Faucet", [1, 1, 0], 2)});
            primitives.push({"type": "cylinder", "position": [3, 2.5, 0], "scale": [0.5, 1.5, 0.5], "rotation": [0, 0, 0], "color": metalColor, "metadata": createMetadata("spout_v", "Spout Tip", "pipe", "Faucet", [1, -1, 0], 2)});
            
            primitives.push({"type": "cylinder", "position": [3, 1.7, 0], "scale": [0.55, 0.2, 0.55], "rotation": [0, 0, 0], "color": "#1E293B", "metadata": createMetadata("aerator", "Aerator", "pipe", "Faucet", [1, -1, 0], 3)});

            primitives.push({"type": "cylinder", "position": [0, 3.8, 0], "scale": [0.4, 1.5, 0.4], "rotation": [0, 0, 0], "color": metalColor, "metadata": createMetadata("valve", "Valve Stem", "valve", "Controls", [0, 1, 0], 3)});
            primitives.push({"type": "box", "position": [0, 4.5, 0], "scale": [3, 0.2, 0.8], "rotation": [0, 0, 0], "color": metalColor, "metadata": createMetadata("handle", "Main Handle", "handle", "Controls", [0, 1, 0], 4)});
            
            primitives.push({"type": "sphere", "position": [1.2, 4.6, 0], "scale": [0.2, 0.1, 0.2], "color": "#EF4444", "metadata": createMetadata("hot_marker", "Hot Indicator", "label", "Controls", [1, 1, 0], 5)});
            primitives.push({"type": "sphere", "position": [-1.2, 4.6, 0], "scale": [0.2, 0.1, 0.2], "color": "#3B82F6", "metadata": createMetadata("cold_marker", "Cold Indicator", "label", "Controls", [-1, 1, 0], 5)});

            return primitives;
        }
    },
    ENGINE: {
        pattern: /engine|motor|v8/i,
        generate: () => {
            const primitives = [];
            const blockColor = "#94A3B8"; 
            const crankColor = "#334155"; 
            const redAccent = "#EF4444"; 
            const metalColor = "#CBD5E1"; 
            const darkMetal = "#1E293B"; 

            // 1. Crankcase / Oil Pan (Bottom)
            primitives.push({"type": "box", "position": [0, -1.2, 0], "scale": [2.2, 1.2, 4.5], "rotation": [0, 0, 0], "color": crankColor, "metadata": createMetadata("oil_pan", "Oil Pan", "chassis", "Engine", [0, -1, 0], 2)});

            // 2. Central Block
            primitives.push({"type": "box", "position": [0, -0.2, 0], "scale": [2.5, 1.5, 4.2], "rotation": [0, 0, 0], "color": blockColor, "metadata": createMetadata("block_center", "Engine Block Center", "chassis", "Engine", [0, 0, 0], 0)});

            // 3. Cylinder Banks (V-shape)
            primitives.push({"type": "box", "position": [-1.1, 1, 0], "scale": [1.6, 2.5, 4], "rotation": [0, 0, 0.785], "color": blockColor, "metadata": createMetadata("bank_l", "Left Cylinder Bank", "chassis", "Engine", [-1, 1, 0], 1)});
            primitives.push({"type": "box", "position": [1.1, 1, 0], "scale": [1.6, 2.5, 4], "rotation": [0, 0, -0.785], "color": blockColor, "metadata": createMetadata("bank_r", "Right Cylinder Bank", "chassis", "Engine", [1, 1, 0], 1)});

            // 4. Valve Covers (Red)
            primitives.push({"type": "box", "position": [-1.9, 1.8, 0], "scale": [1.6, 0.6, 4.1], "rotation": [0, 0, 0.785], "color": redAccent, "metadata": createMetadata("valve_l", "Left Valve Cover", "cover", "Engine", [-1, 1, 0], 3)});
            primitives.push({"type": "box", "position": [1.9, 1.8, 0], "scale": [1.6, 0.6, 4.1], "rotation": [0, 0, -0.785], "color": redAccent, "metadata": createMetadata("valve_r", "Right Valve Cover", "cover", "Engine", [1, 1, 0], 3)});

            // 5. Intake Plenum
            primitives.push({"type": "box", "position": [0, 2.1, 0], "scale": [1.4, 0.8, 4], "rotation": [0, 0, 0], "color": darkMetal, "metadata": createMetadata("plenum", "Intake Plenum", "pipe", "Engine", [0, 1, 0], 3)});

            // 6. Intake Runners & Exhaust Headers (8 of each)
            for (let i = 0; i < 4; i++) {
                let z = -1.5 + i * 1;
                // Runners
                primitives.push({"type": "cylinder", "position": [-0.6, 1.9, z], "scale": [0.2, 1.0, 0.2], "rotation": [0, 0, 1.0], "color": metalColor, "metadata": createMetadata(`runner_l_${i}`, "Intake Runner", "pipe", "Engine", [-1, 1, 0], 2)});
                primitives.push({"type": "cylinder", "position": [0.6, 1.9, z], "scale": [0.2, 1.0, 0.2], "rotation": [0, 0, -1.0], "color": metalColor, "metadata": createMetadata(`runner_r_${i}`, "Intake Runner", "pipe", "Engine", [1, 1, 0], 2)});
                
                // Exhausts
                primitives.push({"type": "cylinder", "position": [-2.2, 0.5, z], "scale": [0.35, 1.5, 0.35], "rotation": [0, 0, 1.57], "color": metalColor, "metadata": createMetadata(`exhaust_l_${i}`, "Exhaust Header", "pipe", "Engine", [-1, 0, 0], 4)});
                primitives.push({"type": "cylinder", "position": [2.2, 0.5, z], "scale": [0.35, 1.5, 0.35], "rotation": [0, 0, 1.57], "color": metalColor, "metadata": createMetadata(`exhaust_r_${i}`, "Exhaust Header", "pipe", "Engine", [1, 0, 0], 4)});
            }

            // 7. Front Pulleys and Belt
            const fz = 2.3; // Front Z position
            primitives.push({"type": "cylinder", "position": [0, -0.5, fz], "scale": [0.8, 0.3, 0.8], "rotation": [1.57, 0, 0], "color": metalColor, "metadata": createMetadata("pulley_crank", "Crank Pulley", "pulley", "Engine", [0, 0, 1], 3)});
            primitives.push({"type": "cylinder", "position": [0, 1.2, fz], "scale": [0.6, 0.3, 0.6], "rotation": [1.57, 0, 0], "color": metalColor, "metadata": createMetadata("pulley_water", "Water Pump Pulley", "pulley", "Engine", [0, 0, 1], 3)});
            primitives.push({"type": "cylinder", "position": [-1.2, 1.2, fz], "scale": [0.4, 0.3, 0.4], "rotation": [1.57, 0, 0], "color": metalColor, "metadata": createMetadata("pulley_alt", "Alternator Pulley", "pulley", "Engine", [-1, 1, 1], 3)});
            primitives.push({"type": "box", "position": [-0.3, 0.4, fz], "scale": [2.6, 2.4, 0.1], "rotation": [0, 0, -0.2], "color": "#111827", "metadata": createMetadata("belt", "Drive Belt", "belt", "Engine", [0, 0, 1], 4)});

            // 8. Air Filter
            primitives.push({"type": "cylinder", "position": [0, 2.7, 1], "scale": [1.5, 0.4, 1.5], "rotation": [0, 0, 0], "color": metalColor, "metadata": createMetadata("air_filter", "Air Filter", "filter", "Engine", [0, 1, 0], 5)});

            return primitives;
        }
    },
    TEAPOT: {
        pattern: /teapot|kettle/i,
        generate: () => {
            const primitives = [];
            const potColor = "#F87171";
            
            primitives.push({"type": "sphere", "position": [0, 0, 0], "scale": [3, 2.5, 3], "rotation": [0, 0, 0], "color": potColor, "metadata": createMetadata("body", "Pot Body", "body", "Teapot", [0, 0, 0], 0)});
            primitives.push({"type": "cylinder", "position": [0, 2.5, 0], "scale": [1.8, 0.5, 1.8], "rotation": [0, 0, 0], "color": "#111827", "metadata": createMetadata("lid", "Lid", "lid", "Teapot", [0, 1, 0], 2)});
            primitives.push({"type": "cone", "position": [3, 0.5, 0], "scale": [0.8, 2.5, 0.8], "rotation": [0, 0, -1], "color": potColor, "metadata": createMetadata("spout", "Spout", "spout", "Teapot", [1, 0, 0], 3)});
            primitives.push({"type": "torus", "position": [-2.8, 0.5, 0], "scale": [2.2, 2.2, 2.2], "rotation": [0, 0, 0], "color": potColor, "metadata": createMetadata("handle", "Handle", "handle", "Teapot", [-1, 0, 0], 3)});

            return primitives;
        }
    }
};

export const masterGenerate = (prompt) => {
    console.log(`Blueprint matching for: "${prompt}"`);
    for (const [key, data] of Object.entries(PROFESSIONAL_BLUEPRINTS)) {
        if (data.pattern.test(prompt)) {
            console.log(`Matched blueprint: ${key}`);
            const primitives = data.generate();
            
            // Auto-assign material names based on color and type
            primitives.forEach(p => {
                let material = "Industrial Polymer";
                const c = p.color ? p.color.toUpperCase() : "";
                const name = p.metadata?.name?.toLowerCase() || "";
                
                if (name.includes("glass") || name.includes("window") || name.includes("bulb")) {
                    material = "Tempered Glass";
                    p.roughness = 0.1;
                    p.metalness = 0.1;
                } else if (name.includes("tire") || name.includes("wheel") || name.includes("seat")) {
                    material = "Vulcanized Rubber / Matte Synthetic";
                    p.roughness = 0.8;
                    p.metalness = 0.1;
                } else if (c.includes("1E293B") || c.includes("111827") || c.includes("334155") || c.includes("000")) {
                    material = "Carbon Fiber / Dark Alloy";
                    p.roughness = 0.6;
                    p.metalness = 0.4;
                } else if (c.includes("94A3B8") || c.includes("CBD5E1") || c.includes("E2E8F0")) {
                    material = "Brushed Aluminum / Steel";
                    p.metalness = 0.8;
                    p.roughness = 0.2;
                } else if (c.includes("EF4444") || c.includes("3B82F6") || c.includes("F87171") || c.includes("0EA5E9")) {
                    material = "Painted Aerospace Aluminum";
                    p.metalness = 0.5;
                    p.roughness = 0.2;
                } else if (c.includes("F8FAFC") || c.includes("F1F5F9")) {
                    material = "High-Gloss Ceramic / Composite";
                    p.roughness = 0.1;
                    p.metalness = 0.2;
                }
                
                if(p.metadata) {
                    p.metadata.materialName = material;
                }
            });
            
            return primitives;
        }
    }
    console.log(`No blueprint matched for: "${prompt}"`);
    return null;
};
