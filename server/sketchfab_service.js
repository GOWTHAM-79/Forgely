import axios from 'axios';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import AdmZip from 'adm-zip';

dotenv.config();

const SKETCHFAB_API_KEY = process.env.SKETCHFAB_API_KEY;
const MODELS_DIR = path.resolve('public/models');

// Ensure the models directory exists
if (!fs.existsSync(MODELS_DIR)) {
    fs.mkdirSync(MODELS_DIR, { recursive: true });
}

export const getDownloadUrl = async (uid) => {
    try {
        if (!SKETCHFAB_API_KEY) throw new Error("No API Key");
        const response = await axios.get(`https://api.sketchfab.com/v3/models/${uid}/download`, {
            headers: {
                Authorization: `Token ${SKETCHFAB_API_KEY}`
            }
        });
        return response.data.gltf?.url || response.data.source?.url;
    } catch (error) {
        console.error('Failed to get download URL:', error.message);
        return null;
    }
};

export const searchSketchfab = async (query) => {
    try {
        console.log(`Searching Sketchfab for: ${query}`);
        if (!SKETCHFAB_API_KEY) {
            console.log("No Sketchfab API key. Returning mock.");
            return {
                name: `[Demo] ${query} Model`,
                uid: 'mock-demo',
                thumbnailUrl: null
            };
        }

        const response = await axios.get('https://api.sketchfab.com/v3/search', {
            params: {
                q: query,
                type: 'models',
                downloadable: true,
                count: 6
            },
            headers: {
                Authorization: `Token ${SKETCHFAB_API_KEY}`
            }
        });

        const models = response.data.results;
        if (models && models.length > 0) {
            // Return multiple results with thumbnails
            return models.map(m => ({
                name: m.name,
                uid: m.uid,
                thumbnailUrl: m.thumbnails?.images?.[0]?.url || null
            }));
        }
        return [];
    } catch (error) {
        console.error('Sketchfab search failed:', error.message);
        return [];
    }
};

// Downloads a Sketchfab model, extracts GLTF, and returns local file path
export const downloadAndExtractModel = async (uid) => {
    const modelDir = path.join(MODELS_DIR, uid);
    
    // Check if already downloaded
    const existingGltf = findGltfFile(modelDir);
    if (existingGltf) {
        console.log(`Model ${uid} already cached locally.`);
        return existingGltf;
    }

    if (!SKETCHFAB_API_KEY) {
        throw new Error('No Sketchfab API key configured');
    }

    console.log(`Downloading model ${uid} from Sketchfab...`);

    // Get download URL
    const downloadUrl = await getDownloadUrl(uid);
    if (!downloadUrl) {
        throw new Error('Could not get download URL for model');
    }

    // Download the file
    const response = await axios.get(downloadUrl, {
        responseType: 'arraybuffer',
        timeout: 60000 // 60s timeout
    });

    const buffer = Buffer.from(response.data);
    
    // Create model directory
    if (!fs.existsSync(modelDir)) {
        fs.mkdirSync(modelDir, { recursive: true });
    }

    // Check if it's a zip file (starts with PK)
    const isZip = buffer[0] === 0x50 && buffer[1] === 0x4B;
    
    if (isZip) {
        console.log(`Extracting ZIP for model ${uid}...`);
        try {
            const zip = new AdmZip(buffer);
            zip.extractAllTo(modelDir, true);
            console.log(`Extracted to ${modelDir}`);
        } catch (e) {
            console.error('ZIP extraction failed:', e.message);
            // Try saving as raw glb
            const glbPath = path.join(modelDir, 'scene.glb');
            fs.writeFileSync(glbPath, buffer);
        }
    } else {
        // Might be a direct GLB/GLTF file
        const ext = buffer[0] === 0x67 && buffer[1] === 0x6C ? 'glb' : 'gltf';
        // Check for glTF binary magic bytes
        const isGlb = buffer.length > 4 && buffer.readUInt32LE(0) === 0x46546C67; // 'glTF'
        const filename = isGlb ? 'scene.glb' : 'scene.gltf';
        fs.writeFileSync(path.join(modelDir, filename), buffer);
        console.log(`Saved as ${filename}`);
    }

    // Find the GLTF/GLB file
    const gltfPath = findGltfFile(modelDir);
    if (!gltfPath) {
        throw new Error('No GLTF/GLB file found after extraction');
    }

    console.log(`Model ${uid} ready at: ${gltfPath}`);
    return gltfPath;
};

function findGltfFile(dir) {
    if (!fs.existsSync(dir)) return null;
    
    // Search recursively for .gltf or .glb files
    const search = (d) => {
        const entries = fs.readdirSync(d, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(d, entry.name);
            if (entry.isDirectory()) {
                const result = search(fullPath);
                if (result) return result;
            } else if (entry.name.endsWith('.gltf') || entry.name.endsWith('.glb')) {
                return fullPath;
            }
        }
        return null;
    };
    
    return search(dir);
}
