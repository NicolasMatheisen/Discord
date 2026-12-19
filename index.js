import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client, Collection, GatewayIntentBits } from 'discord.js';
import { loadEnvironment } from './src/config/environment.js';
import { loadCommands, loadEvents } from './src/infrastructure/discord/loadModules.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function start() {
	const environment = loadEnvironment();
	const client = new Client({ intents: [GatewayIntentBits.Guilds] });

	client.commands = new Collection();
	client.cooldowns = new Collection();

	const commands = await loadCommands(path.join(__dirname, 'src', 'commands'));
	for (const [name, command] of commands) {
		client.commands.set(name, command);
	}

	const events = await loadEvents(path.join(__dirname, 'src', 'events'));
	for (const event of events) {
		const handler = (...args) => event.execute(...args);
		if (event.once) client.once(event.name, handler);
		else client.on(event.name, handler);
	}

	await client.login(environment.discordToken);
}

start().catch((error) => {
	console.error('[FATAL] Discord bot could not start:', error);
	process.exitCode = 1;
});