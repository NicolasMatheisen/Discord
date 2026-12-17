import { SlashCommandBuilder } from 'discord.js';
import { getCurrentDBDVersion } from '../utils/getCurrentDBDVersion.js';

export const data = new SlashCommandBuilder()
	.setName('dbdversion')
	.setDescription('Displays the current version of Dead by Daylight.');

export const cooldown = 5;

export async function execute(interaction) {
	await interaction.deferReply();

	try {
		const version = await getCurrentDBDVersion();
		if (!version) {
			await interaction.editReply('Die aktuelle Dead by Daylight-Version konnte nicht abgerufen werden.');
			return;
		}
		await interaction.editReply(`Current Dead by Daylight Version: **${version}**`);
	}
	catch (error) {
		console.error(error);
		await interaction.editReply('Error occurred while fetching the Dead by Daylight version.');
	}
}
