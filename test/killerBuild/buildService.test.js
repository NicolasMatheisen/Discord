import test from 'node:test';
import assert from 'node:assert/strict';
import { createKillerBuild } from '../../src/application/killerBuild/buildService.js';

const killers = [{
	id: 'nurse',
	name: 'The Nurse',
	data: {
		power: 'Blink',
		unique_perks: [
			{ name: 'A Nurse\'s Calling', tags: ['a'] },
			{ name: 'Stridor', tags: ['b'] },
			{ name: 'Thanatophobia', tags: ['c'] },
			{ name: 'Watchful', tags: ['d'] },
		],
		addons: [
			{ name: 'Wooden Horse', tags: ['addon'] },
			{ name: 'Bad Man Keepsake', tags: ['addon'] },
		],
	},
}];

const offerings = [{ name: 'Bloody Party Streamers' }];
const warningRules = [{
	requiredTags: ['a', 'b'],
	message: 'Conflict',
}];

test('creates a valid killer build', () => {
	const result = createKillerBuild({
		killerId: 'nurse',
		perkNames: ['A Nurse\'s Calling', 'Stridor', 'Thanatophobia', 'Watchful'],
		addonNames: ['Wooden Horse', 'Bad Man Keepsake'],
		offeringName: 'Bloody Party Streamers',
		killers,
		offerings,
		warningRules,
	});

	assert.equal(result.error, undefined);
	assert.equal(result.killer.name, 'The Nurse');
	assert.equal(result.warnings.length, 1);
	assert.equal(result.warnings[0].message, 'Conflict');
});

test('rejects duplicate perks', () => {
	const result = createKillerBuild({
		killerId: 'nurse',
		perkNames: ['Stridor', 'Stridor', 'Thanatophobia', 'Watchful'],
		addonNames: ['Wooden Horse', 'Bad Man Keepsake'],
		offeringName: 'Bloody Party Streamers',
		killers,
		offerings,
		warningRules,
	});

	assert.equal(result.error, 'Its not allowed to select the same perk twice.');
});

test('rejects an addon that does not belong to the killer', () => {
	const result = createKillerBuild({
		killerId: 'nurse',
		perkNames: ['A Nurse\'s Calling', 'Stridor', 'Thanatophobia', 'Watchful'],
		addonNames: ['Unknown Addon', 'Bad Man Keepsake'],
		offeringName: 'Bloody Party Streamers',
		killers,
		offerings,
		warningRules,
	});

	assert.equal(result.error, 'At least one selected addon does not belong to this killer.');
});
