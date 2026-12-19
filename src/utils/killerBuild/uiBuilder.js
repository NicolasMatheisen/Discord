import {
	ContainerBuilder,
	MessageFlags,
	SeparatorSpacingSize,
	ActionRowBuilder,
	ButtonBuilder,
	ButtonStyle,
	ComponentType,
} from 'discord.js';

const formatWarnings = (warnings) =>
	warnings
		.map(({ groups, message }) => {
			const blocks = groups
				.map(({ tag, perks }) => {
					const list = perks.length
						? perks.map((p) => `> \`${p}\``).join('\n')
						: '> `kein ausgewählter Perk`';
					return `**\`${tag}\`**\n${list}`;
				})
				.join('\n\n');
			return `${blocks}\n\n**Problem:** ${message}`;
		})
		.join('\n\n');

const separator = (sep) =>
	sep.setDivider(true).setSpacing(SeparatorSpacingSize.Small);

export function createBuildContainer(build, showWarnings = false) {
	const container = new ContainerBuilder().setAccentColor(0x8b0000);

	if (showWarnings) {
		return container.addTextDisplayComponents((t) =>
			t.setContent(`### ⚠️ POSSIBLE CONFLICT\n${formatWarnings(build.warnings)}`),
		);
	}

	const perkText = build.rawPerks.map((p, i) => `**${i + 1}.** ${p}`).join('\n');
	const addonText = build.rawAddons.map((a, i) => `**${i + 1}.** ${a}`).join('\n');

	return container
		.addTextDisplayComponents((t) => t.setContent(`# ${build.killer.name} — Killer Build`))
		.addSeparatorComponents(separator)
		.addTextDisplayComponents((t) =>
			t.setContent(`### POWER\n${build.killer.data.power || 'No power specified'}`),
		)
		.addSeparatorComponents(separator)
		.addTextDisplayComponents((t) => t.setContent(`### PERKS\n${perkText}`))
		.addTextDisplayComponents((t) => t.setContent(`### ADD-ONS\n${addonText}`))
		.addSeparatorComponents(separator)
		.addTextDisplayComponents((t) => t.setContent(`### OFFERING\n${build.offering.name}`));
}

export async function sendBuildResponse(interaction, build) {
	const components = [createBuildContainer(build)];

	if (build.warnings.length > 0) {
		components.push(
			new ActionRowBuilder().addComponents(
				new ButtonBuilder()
					.setCustomId(`show_warnings:${interaction.id}`)
					.setLabel('⚠️ Show Warnings')
					.setStyle(ButtonStyle.Secondary),
			),
		);
	}

	await interaction.reply({ flags: MessageFlags.IsComponentsV2, components });

	if (build.warnings.length > 0) {
		const response = await interaction.fetchReply();
		const collector = response.createMessageComponentCollector({
			componentType: ComponentType.Button,
			time: 15 * 60 * 1000,
			filter: (i) =>
				i.customId === `show_warnings:${interaction.id}` &&
				i.user.id === interaction.user.id,
		});

		collector.on('collect', (i) =>
			i.update({ components: [createBuildContainer(build, true)] }),
		);
	}
}