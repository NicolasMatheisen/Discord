import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '..', '..', 'data');
const warningsFile = path.join(dataDir, 'warnings.json');
const killersDir = path.join(dataDir, 'killers');
const offeringsFile = path.join(killersDir, 'killerOfferings.json');

export async function loadKillers() {
	const files = (await readdir(killersDir)).filter(
		(file) =>
			file.toLowerCase().endsWith('.json') &&
			file.toLowerCase() !== 'killerofferings.json',
	);

	const killers = [];
	for (const file of files) {
		const json = JSON.parse(
			await readFile(path.join(killersDir, file), 'utf8'),
		);
		for (const [key, data] of Object.entries(json)) {
			killers.push({ id: key, name: data.name ?? key, data });
		}
	}
	return killers;
}

export async function loadOfferings() {
	const json = JSON.parse(await readFile(offeringsFile, 'utf8'));
	return json.offerings ?? [];
}

export async function loadWarnings() {
	const json = JSON.parse(await readFile(warningsFile, 'utf8'));
	return Array.isArray(json) ? json : json.warnings ?? [];
}