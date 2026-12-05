import { Events } from 'discord.js';
import { startVersionChecker } from '../src/services/versionChecker.js';

const readyEvent = {
	name: Events.ClientReady,
	once: true,
	execute(client) {
		console.log(`Ready! Logged in as ${client.user.tag}`);
		startVersionChecker(30);
	},
};

export default readyEvent;