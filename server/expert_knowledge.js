/**
 * Expert Knowledge Base derived from CAD images dataset
 * This module provides technical assembly instructions for various categories
 */

export const EXPERT_KNOWLEDGE = {
    AIR: {
        description: "Aircraft and Drone structures",
        vocabulary: ["fuselage", "empennage", "dihedral-wing", "nacelle", "stabilizer", "landing-gear"],
        rules: [
            "Main body (fuselage) should be a long tapered cylinder or box.",
            "Wings must be thin trapezoids/boxes, angled slightly upwards (dihedral).",
            "Engines (nacelles) should be cylinders mounted under wings or at the rear.",
            "Tail section must include both vertical and horizontal stabilizers."
        ]
    },
    FURNITURE: {
        description: "Beds, Benches, and Chairs",
        vocabulary: ["frame-support", "orthopedic-surface", "backrest", "leg-strut", "headboard"],
        rules: [
            "Beds: Low rectangular frame with a slightly thicker mattress box on top and a tall headboard box.",
            "Benches/Chairs: Flat seat box supported by 4 thin cylinders/boxes (legs). Chairs include a backrest box.",
            "Use wood-like colors (#8B4513) or metallic finishes (#C0C0C0)."
        ]
    },
    CONTAINERS: {
        description: "Bottles, Bowls, and Cups",
        vocabulary: ["vessel-body", "rim", "neck", "aperture", "handle-loop"],
        rules: [
            "Bottles: Wide cylinder base, transitioning to a narrow cylinder neck, with a small cylinder cap.",
            "Cups: Hollow-look cylinder with a torus or half-torus handle attached to the side.",
            "Bowls: Hemisphere or shallow wide cylinder with a reinforced rim (thin ring/torus)."
        ]
    },
    VEHICLES: {
        description: "Automotive structures",
        vocabulary: ["chassis", "cabin-enclosure", "wheel-well", "axle", "headlight-assembly"],
        rules: [
            "Main chassis is a large low box.",
            "Cabin enclosure is a smaller box on top, often tapered or angled.",
            "Wheels must be 4 cylinders rotated 90 degrees on the X-axis, placed at corners.",
            "Include small spheres or boxes at the front for headlights."
        ]
    },
    INSTRUMENTS: {
        description: "Musical and Technical instruments",
        vocabulary: ["sound-box", "neck-fretboard", "headstock", "tuning-pegs"],
        rules: [
            "Guitars: Large flat box or overlapping cylinders for the body, connected to a long thin box (neck).",
            "Headstock is a small flat box at the end of the neck.",
            "Lamps: Weighted flat cylinder base, vertical thin cylinder stand, and a cone or cylinder shade on top."
        ]
    }
};

export const getKnowledgePrompt = () => {
    let prompt = "\nExpert Design Rules (Derived from CAD Dataset):\n";
    for (const [category, data] of Object.entries(EXPERT_KNOWLEDGE)) {
        prompt += `- ${category}: ${data.rules.join(' ')}\n`;
        prompt += `  Technical Vocab: ${data.vocabulary.join(', ')}\n`;
    }
    return prompt;
};
