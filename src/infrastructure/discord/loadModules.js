import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

async function loadJavaScriptModules(directory) {
	const entries = await fs.readdir(directory, { withFileTypes: true });
	const modules = [];

	for (const entry of entries) {
		if (!entry.isFile() || !entry.name.endsWith('.js')) continue;

		const filePath = path.join(directory, entry.name);
		modules.push({
			filePath,
			module: await import(pathToFileURL(filePath).href),
		});
	}

	return modules;
}

export async function loadCommands(directory) {
	const commands = new Map();

	for (const { filePath, module } of await loadJavaScriptModules(directory)) {
		if (!('data' in module) || !('execute' in module)) {
			console.warn(`[WARNING] The command at ${filePath} is missing "data" or "execute".`);
			continue;
		}
		if (commands.has(module.data.name)) {
			throw new Error(`Duplicate slash command: ${module.data.name}`);
		}
		commands.set(module.data.name, module);
	}

	return commands;
}

export async function loadEvents(directory) {
	const events = [];

	for (const { filePath, module } of await loadJavaScriptModules(directory)) {
		if (!('default' in module) || !module.default?.name || !module.default?.execute) {
			console.warn(`[WARNING] The event at ${filePath} is missing "default", "name", or "execute".`);
			continue;
		}
		events.push(module.default);
	}

	return events;
}
