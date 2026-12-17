import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCurrentDBDVersion } from '../utils/getCurrentDBDVersion.js';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const versionFile = path.resolve(__dirname, '..', 'data', 'version.json');
const WEBHOOK_URL = process.env.WEBHOOK_URL;
const DISCORD_USER_ID = process.env.DISCORD_USER_ID;


async function sendWebhookNotification(oldVersion, newVersion) {
	if (!WEBHOOK_URL || WEBHOOK_URL.includes('HIER_EINFÜGEN')) {
		console.warn('[WEBHOOK] Keine gültige Webhook-URL konfiguriert.');
		return true;
	}

	const payload = {
		username: 'DBD Version Tracker',
		content: DISCORD_USER_ID ? `<@${DISCORD_USER_ID}>` : '',
		embeds: [
			{
				title: '🚨 Neues Dead by Daylight Update!',
				description: 'Eine neue Version von DBD wurde veröffentlicht.',
				color: 0x8b0000,
				fields: [
					{
						name: 'Alte Version',
						value: `\`${oldVersion}\``,
						inline: true,
					},
					{
						name: 'Neue Version',
						value: `\`${newVersion}\``,
						inline: true,
					},
				],
				timestamp: new Date().toISOString(),
			},
		],
	};

	try {
		const response = await fetch(WEBHOOK_URL, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(payload),
		});

		if (!response.ok) {
			console.error(`[WEBHOOK ERROR] HTTP Status ${response.status}`);
			return false;
		}

		return true;
	}
	catch (error) {
		console.error('[WEBHOOK ERROR] Fehler beim Senden des Webhooks:', error);
		return false;
	}
}

async function checkForNewVersion() {
	const latestVersion = await getCurrentDBDVersion();
	if (!latestVersion) return;

	try {
		const fileData = JSON.parse(await readFile(versionFile, 'utf8'));

		if (fileData.currentVersion !== latestVersion) {
			const oldVersion = fileData.currentVersion;
			console.log(`[UPDATE] Neue DBD Version entdeckt: ${latestVersion} (Alt: ${oldVersion})`);

			const notificationSent = await sendWebhookNotification(oldVersion, latestVersion);
			if (notificationSent) {
				fileData.currentVersion = latestVersion;
				await writeFile(versionFile, JSON.stringify(fileData, null, 2), 'utf8');
			}
		}
	}
	catch (error) {
		console.error('[ERROR] Konnte version.json nicht verarbeiten:', error);
	}
}

export function startVersionChecker(intervalMinutes = 30) {
	const intervalMs = intervalMinutes * 60 * 1000;
	checkForNewVersion();
	setInterval(checkForNewVersion, intervalMs);
}