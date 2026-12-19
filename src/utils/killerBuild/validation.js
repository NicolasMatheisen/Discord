import {
	ADDON_OPTION_NAMES,
	PERK_OPTION_NAMES,
	createKillerBuild,
} from '../../application/killerBuild/buildService.js';

export function validateBuild(interaction, killers, offerings, warningRules) {
	return createKillerBuild({
		killerId: interaction.options.getString('killer', true),
		perkNames: PERK_OPTION_NAMES.map((name) =>
			interaction.options.getString(name, true),
		),
		addonNames: ADDON_OPTION_NAMES.map((name) =>
			interaction.options.getString(name, true),
		),
		offeringName: interaction.options.getString('offering', true),
		killers,
		offerings,
		warningRules,
	});
}