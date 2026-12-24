import axios from 'axios';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

const SKETCHFAB_API_KEY = 'b8eac1ecdd62490a8cff2c7f13e0ba65';
const uid = '80d9392bf1e640098f2f6365c7bbec74';

async function test() {
    try {
        console.log(`Attempting to get download URL for UID: ${uid}`);
        const response = await axios.get(`https://api.sketchfab.com/v3/models/${uid}/download`, {
            headers: {
                Authorization: `Token ${SKETCHFAB_API_KEY}`
            }
        });
        console.log('Response Data:', JSON.stringify(response.data, null, 2));
    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
}

test();
