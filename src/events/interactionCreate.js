import { Events, MessageFlags, Collection } from 'discord.js';

const DEFAULT_COOLDOWN_SECONDS = 3;
const ERROR_MESSAGE = 'There was an error while executing this command!';

function checkCooldown(interaction, command) {
	const { cooldowns } = interaction.client;

	if (!cooldowns.has(command.data.name)) {
		cooldowns.set(command.data.name, new Collection());
	}

	const now = Date.now();
	const timestamps = cooldowns.get(command.data.name);
	const cooldownAmount = (command.cooldown ?? DEFAULT_COOLDOWN_SECONDS) * 1_000;
	const expirationTime = (timestamps.get(interaction.user.id) ?? 0) + cooldownAmount;

	if (now < expirationTime) {
		const expiredTimestamp = Math.round(expirationTime / 1_000);
		return interaction.reply({
			content: `Please wait, you are on a cooldown for \`${command.data.name}\`. You can use it again <t:${expiredTimestamp}:R>.`,
			flags: MessageFlags.Ephemeral,
		});
	}

	timestamps.set(interaction.user.id, now);
	setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);
	return null;
}

async function handleChatInput(interaction) {
	const command = interaction.client.commands.get(interaction.commandName);

	if (!command) {
		console.error(`No command matching ${interaction.commandName} was found.`);
		return;
	}

	const cooldownReply = await checkCooldown(interaction, command);
	if (cooldownReply) return;

	try {
		await command.execute(interaction);
	}
	catch (error) {
		console.error(error);
		const method = interaction.replied || interaction.deferred ? 'followUp' : 'reply';
		await interaction[method]({ content: ERROR_MESSAGE, flags: MessageFlags.Ephemeral });
	}
}

async function handleAutocomplete(interaction) {
	const command = interaction.client.commands.get(interaction.commandName);

	if (!command || typeof command.autocomplete !== 'function') {
		if (!command) console.error(`No command matching ${interaction.commandName} was found.`);
		return interaction.respond([]);
	}

	try {
		await command.autocomplete(interaction);
	}
	catch (error) {
		console.error(error);
		await interaction.respond([]).catch((respondError) => {
			console.error('Failed to respond to autocomplete interaction:', respondError);
		});
	}
}

const interactionCreate = {
	name: Events.InteractionCreate,
	async execute(interaction) {
		if (interaction.isChatInputCommand()) {
			await handleChatInput(interaction);
		}
		else if (interaction.isAutocomplete()) {
			await handleAutocomplete(interaction);
		}
	},
};

export default interactionCreate;