import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnvironment } from './src/config/environment.js';
import { loadCommands } from './src/infrastructure/discord/loadModules.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const environment = loadEnvironment();
const commandModules = await loadCommands(path.join(__dirname, 'src', 'commands'));
const commands = [...commandModules.values()].map((command) => command.data);

const rest = new REST().setToken(environment.discordToken);

try {
	console.log(`Started refreshing ${commands.length} application (/) commands.`);
	const data = await rest.put(
		Routes.applicationCommands(environment.discordClientId),
		{ body: commands },
	);
	console.log(`Successfully reloaded ${data.length} application (/) commands.`);
}
catch (error) {
	console.error(error);
}