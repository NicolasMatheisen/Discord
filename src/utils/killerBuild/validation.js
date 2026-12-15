import { perkOptionNames, addonOptionNames } from './autocomplete.js';

function evaluateWarnings(selectedItems, selectedPerks, warningRules) {
	return warningRules.flatMap((rule) => {
		const matches = rule.requiredTags.every((tag) =>
			selectedItems.some((item) => item.tags?.includes(tag)),
		);
		if (!matches) return [];

		const groups = rule.requiredTags.map((tag) => ({
			tag,
			perks: selectedPerks
				.filter((p) => p.tags?.includes(tag))
				.map((p) => p.name),
		}));
		return [{ groups, message: rule.message }];
	});
}

export function validateBuild(interaction, killers, offerings, warningRules) {
	const killer = killers.find(
		(k) => k.id === interaction.options.getString('killer', true),
	);
	if (!killer) return { error: 'Killer not found.' };

	const rawPerks = perkOptionNames.map((n) => interaction.options.getString(n, true));
	const normPerks = rawPerks.map((p) => p.toLowerCase());
	if (new Set(normPerks).size !== rawPerks.length) {
		return { error: 'Its not allowed to select the same perk twice.' };
	}

	const allPerks = killers.flatMap((k) => k.data.unique_perks ?? []);
	const selectedPerkData = allPerks.filter((p) =>
		normPerks.includes(p.name.toLowerCase()),
	);
	if (selectedPerkData.length !== rawPerks.length) {
		return { error: 'At least one selected perk is invalid.' };
	}

	const rawAddons = addonOptionNames.map((n) => interaction.options.getString(n, true));
	const normAddons = rawAddons.map((a) => a.toLowerCase());
	if (new Set(normAddons).size !== rawAddons.length) {
		return { error: 'Its not allowed to select the same addon twice.' };
	}

	const selectedAddonData = (killer.data.addons ?? []).filter((a) =>
		normAddons.includes(a.name.toLowerCase()),
	);
	if (selectedAddonData.length !== rawAddons.length) {
		return { error: 'At least one selected addon does not belong to this killer.' };
	}

	const offeringName = interaction.options.getString('offering', true);
	const offering = offerings.find(
		(o) => o.name.toLowerCase() === offeringName.toLowerCase(),
	);
	if (!offering) return { error: 'Offering not found.' };

	const warnings = evaluateWarnings(
		[...selectedPerkData, ...selectedAddonData],
		selectedPerkData,
		warningRules,
	);

	return { killer, rawPerks, rawAddons, offering, warnings };
}