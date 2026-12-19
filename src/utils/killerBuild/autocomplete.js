import { loadKillers, loadOfferings } from './dataLoader.js';
import {
	PERK_OPTION_NAMES as perkOptionNames,
	ADDON_OPTION_NAMES as addonOptionNames,
} from '../../application/killerBuild/buildService.js';

const formatChoices = (items, query) =>
	items
		.filter((item) => item.name.toLowerCase().includes(query))
		.slice(0, 25)
		.map((item) => ({ name: item.name.slice(0, 100), value: item.value }));

const getPerkChoices = (killers, focusedName, interaction) => {
	const selected = new Set(
		perkOptionNames
			.filter((name) => name !== focusedName)
			.map((name) => interaction.options.getString(name)?.toLowerCase())
			.filter(Boolean),
	);

	return [
		...new Map(
			killers
				.flatMap((k) => k.data.unique_perks ?? [])
				.filter((p) => p.name && !selected.has(p.name.toLowerCase()))
				.map((p) => [p.name.toLowerCase(), { name: p.name, value: p.name }]),
		).values(),
	];
};

const getAddonChoices = (killers, focusedName, interaction) => {
	const killer = killers.find(
		(k) => k.id === interaction.options.getString('killer'),
	);
	if (!killer) return null;

	const otherOpt = focusedName === 'addon1' ? 'addon2' : 'addon1';
	const otherAddon = interaction.options.getString(otherOpt)?.toLowerCase();

	return (killer.data.addons ?? [])
		.filter((a) => a.name.toLowerCase() !== otherAddon)
		.map((a) => ({ name: a.name, value: a.name }));
};

export async function handleAutocomplete(interaction) {
	try {
		const focused = interaction.options.getFocused(true);
		const query = String(focused.value).toLowerCase();
		const killers = await loadKillers();

		if (focused.name === 'killer') {
			return interaction.respond(
				formatChoices(killers.map((k) => ({ name: k.name, value: k.id })), query),
			);
		}
		if (perkOptionNames.includes(focused.name)) {
			return interaction.respond(
				formatChoices(getPerkChoices(killers, focused.name, interaction), query),
			);
		}
		if (addonOptionNames.includes(focused.name)) {
			const addons = getAddonChoices(killers, focused.name, interaction);
			return interaction.respond(addons ? formatChoices(addons, query) : []);
		}
		if (focused.name === 'offering') {
			const offerings = (await loadOfferings()).map((o) => ({
				name: o.name,
				value: o.name,
			}));
			return interaction.respond(formatChoices(offerings, query));
		}
		return interaction.respond([]);
	}
	catch (error) {
		console.error('Autocomplete error:', error);
		await interaction.respond([]).catch((respondError) => {
			console.error('Could not respond to autocomplete:', respondError);
		});
	}
}