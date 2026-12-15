import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { loadKillers, loadOfferings, loadWarnings } from '../utils/killerBuild/dataLoader.js';
import { handleAutocomplete } from '../utils/killerBuild/autocomplete.js';
import { validateBuild } from '../utils/killerBuild/validation.js';
import { sendBuildResponse } from '../utils/killerBuild/uiBuilder.js';

const addAutoOption = (sub, name, description) =>
	sub.addStringOption((opt) =>
		opt.setName(name).setDescription(description).setRequired(true).setAutocomplete(true),
	);

export const data = new SlashCommandBuilder()
	.setName('create-killer-build')
	.setDescription('Creates a killer build for Dead by Daylight')
	.addSubcommand((sub) => {
		sub.setName('build').setDescription('Creates a build for the selected killer');
		addAutoOption(sub, 'killer', 'Select a killer');
		addAutoOption(sub, 'addon1', 'First add-on');
		addAutoOption(sub, 'addon2', 'Second add-on');
		addAutoOption(sub, 'perk1', 'First perk');
		addAutoOption(sub, 'perk2', 'Second perk');
		addAutoOption(sub, 'perk3', 'Third perk');
		addAutoOption(sub, 'perk4', 'Fourth perk');
		addAutoOption(sub, 'offering', 'Select an offering');
		return sub;
	});

export const autocomplete = handleAutocomplete;

export async function execute(interaction) {
	const [killers, offerings, warningRules] = await Promise.all([
		loadKillers(),
		loadOfferings(),
		loadWarnings(),
	]);

	const result = validateBuild(interaction, killers, offerings, warningRules);

	if (result.error) {
		return interaction.reply({
			content: result.error,
			flags: MessageFlags.Ephemeral,
		});
	}

	await sendBuildResponse(interaction, result);
}