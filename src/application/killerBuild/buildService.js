export const PERK_OPTION_NAMES = ['perk1', 'perk2', 'perk3', 'perk4'];
export const ADDON_OPTION_NAMES = ['addon1', 'addon2'];

function evaluateWarnings(selectedItems, selectedPerks, warningRules) {
	return warningRules.flatMap((rule) => {
		const matches = rule.requiredTags?.every((tag) =>
			selectedItems.some((item) => item.tags?.includes(tag)),
		);
		if (!matches) return [];

		const groups = rule.requiredTags.map((tag) => ({
			tag,
			perks: selectedPerks
				.filter((perk) => perk.tags?.includes(tag))
				.map((perk) => perk.name),
		}));
		return [{ groups, message: rule.message }];
	});
}

export function createKillerBuild({
	killerId,
	perkNames,
	addonNames,
	offeringName,
	killers,
	offerings,
	warningRules,
}) {
	const killer = killers.find((candidate) => candidate.id === killerId);
	if (!killer) return { error: 'Killer not found.' };

	const normalizedPerks = perkNames.map((name) => name.toLowerCase());
	if (new Set(normalizedPerks).size !== perkNames.length) {
		return { error: 'Its not allowed to select the same perk twice.' };
	}

	const allPerks = killers.flatMap((candidate) => candidate.data.unique_perks ?? []);
	const selectedPerkData = [...new Map(
		allPerks
			.filter((perk) => normalizedPerks.includes(perk.name.toLowerCase()))
			.map((perk) => [perk.name.toLowerCase(), perk]),
	).values()];
	if (selectedPerkData.length !== perkNames.length) {
		return { error: 'At least one selected perk is invalid.' };
	}

	const normalizedAddons = addonNames.map((name) => name.toLowerCase());
	if (new Set(normalizedAddons).size !== addonNames.length) {
		return { error: 'Its not allowed to select the same addon twice.' };
	}

	const selectedAddonData = (killer.data.addons ?? []).filter((addon) =>
		normalizedAddons.includes(addon.name.toLowerCase()),
	);
	if (selectedAddonData.length !== addonNames.length) {
		return { error: 'At least one selected addon does not belong to this killer.' };
	}

	const offering = offerings.find(
		(candidate) => candidate.name.toLowerCase() === offeringName.toLowerCase(),
	);
	if (!offering) return { error: 'Offering not found.' };

	const warnings = evaluateWarnings(
		[...selectedPerkData, ...selectedAddonData],
		selectedPerkData,
		warningRules,
	);

	return {
		killer,
		rawPerks: perkNames,
		rawAddons: addonNames,
		offering,
		warnings,
	};
}
