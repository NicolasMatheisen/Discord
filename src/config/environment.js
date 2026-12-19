export function loadEnvironment() {
	const discordToken = process.env.DISCORD_TOKEN;
	const discordClientId = process.env.DISCORD_CLIENT_ID ?? process.env.clientId;

	if (!discordToken) {
		throw new Error('DISCORD_TOKEN is required.');
	}
	if (!discordClientId) {
		throw new Error('DISCORD_CLIENT_ID is required.');
	}

	return {
		discordToken,
		discordClientId,
		webhookUrl: process.env.WEBHOOK_URL,
		discordUserId: process.env.DISCORD_USER_ID,
	};
}
