import { masterGenerate } from './master_blueprints.js';
import { parametricGenerate } from './parametric_blueprints.js';
import { recognizeAndBuild } from './fine_tuned_knowledge.js';

const prompt = process.argv[2] || 'airplane';
console.log('Result for:', prompt);

const master = masterGenerate(prompt);
const parametric = parametricGenerate(prompt);
const fineTuned = recognizeAndBuild(prompt);

console.log('\n--- MASTER BLUEPRINT ---');
console.log(JSON.stringify(master, null, 2));

console.log('\n--- PARAMETRIC BLUEPRINT ---');
console.log(JSON.stringify(parametric, null, 2));

console.log('\n--- FINE-TUNED BLUEPRINT ---');
console.log(JSON.stringify(fineTuned, null, 2));
