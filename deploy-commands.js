import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const token = process.env.DISCORD_TOKEN;
const clientId = process.env.clientId;
const commands = [];

const foldersPath = path.join(__dirname, 'commands');
const commandItems = fs.readdirSync(foldersPath, { withFileTypes: true });

for (const item of commandItems) {
	if (!item.isFile()) continue;

	if (!item.name.endsWith('.js')) continue;

	const filePath = path.join(foldersPath, item.name);
	const command = await import(filePath);

	if ('data' in command && 'execute' in command) {
		commands.push(command.data);
	}
	else {
		console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
	}
}

const rest = new REST().setToken(token);

(async () => {
	try {
		console.log(`Started refreshing ${commands.length} application (/) commands.`);

		const data = await rest.put(Routes.applicationCommands(clientId), { body: commands });

		console.log(`Successfully reloaded ${data.length} application (/) commands.`);
	}
	catch (error) {
		console.error(error);
	}
})();