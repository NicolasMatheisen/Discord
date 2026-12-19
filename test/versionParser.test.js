import test from 'node:test';
import assert from 'node:assert/strict';
import { parseVersionFromNews } from '../src/utils/getCurrentDBDVersion.js';

test('returns the latest stable version', () => {
	const result = parseVersionFromNews([
		{ feedname: 'steam_community_announcements', title: '9.2.0 PTB Update' },
		{ feedname: 'steam_community_announcements', title: '9.1.1 Patch Notes' },
	]);

	assert.equal(result, '9.1.1');
});

test('ignores unrelated news and PTB versions', () => {
	const result = parseVersionFromNews([
		{ feedname: 'community', title: '9.2.0 Patch Notes' },
		{ feedname: 'steam_community_announcements', title: 'Midweek Sale' },
	]);

	assert.equal(result, null);
});
