import js from '@eslint/js';
import globals from 'globals';
import boundaries from 'eslint-plugin-boundaries';

export default [
	js.configs.recommended,
	{
		languageOptions: {
			ecmaVersion: 'latest',
			globals: {
				...globals.node,
			},
		},
		plugins: {
			boundaries,
		},
		settings: {
			'boundaries/elements': [
				{ type: 'commands', pattern: 'src/commands/' },
				{ type: 'events', pattern: 'src/events/' },
				{ type: 'services', pattern: 'src/services/' },
				{ type: 'data', pattern: 'src/data/' },
				{ type: 'utils', pattern: 'src/utils/' },
				{ type: 'application', pattern: 'src/application/' },
				{ type: 'config', pattern: 'src/config/' },
				{ type: 'infrastructure', pattern: 'src/infrastructure/' },
			],
		},
		rules: {
			'arrow-spacing': ['warn', { before: true, after: true }],
			'brace-style': ['error', 'stroustrup', { allowSingleLine: true }],
			'comma-dangle': ['error', 'always-multiline'],
			'comma-spacing': 'error',
			'comma-style': 'error',
			'complexity': ['warn', { max: 10 }],
			curly: ['error', 'multi-line', 'consistent'],
			'dot-location': ['error', 'property'],
			'handle-callback-err': 'off',
			indent: ['error', 'tab'],
			'keyword-spacing': 'error',
			'max-depth': ['warn', { max: 3 }],
			'max-lines': ['warn', { max: 100 }],
			'max-nested-callbacks': ['error', { max: 3 }],
			'max-statements-per-line': ['error', { max: 2 }],
			'no-console': 'off',
			'no-else-return': 'warn',
			'no-empty-function': 'error',
			'no-floating-decimal': 'error',
			'no-inline-comments': 'error',
			'no-lonely-if': 'error',
			'no-multi-spaces': 'error',
			'no-multiple-empty-lines': ['error', { max: 2, maxEOF: 1, maxBOF: 0 }],
			'no-shadow': ['error', { allow: ['err', 'resolve', 'reject'] }],
			'no-trailing-spaces': ['error'],
			'no-var': 'error',
			'no-undef': 'off',
			'object-curly-spacing': ['error', 'always'],
			'prefer-const': 'error',
			quotes: ['error', 'single'],
			semi: ['error', 'always'],
			'space-before-blocks': 'error',
			'space-before-function-paren': [
				'error',
				{
					anonymous: 'never',
					named: 'never',
					asyncArrow: 'always',
				},
			],
			'space-in-parens': 'error',
			'space-infix-ops': 'error',
			'space-unary-ops': 'error',
			'spaced-comment': 'error',
			yoda: 'error',

			'boundaries/element-types': [
				'error',
				{
					default: 'disallow',
					// Erstmal ist alles verboten!
					rules: [
						// Commands dürfen Services und Utils nutzen
						{ from: 'commands', allow: ['services', 'utils', 'application'] },
						// Events dürfen Services und Utils nutzen
						{ from: 'events', allow: ['services', 'utils', 'application'] },
						// Services dürfen nur auf Data und Utils zugreifen (nicht auf Commands oder Events!)
						{ from: 'services', allow: ['data', 'utils'] },
						// Data darf nur Utils nutzen
						{ from: 'data', allow: ['utils'] },
						// Utils dürfen Application-Funktionen und sich selbst nutzen
						{ from: 'utils', allow: ['application'] },
						{ from: 'application', allow: [] },
						{ from: 'config', allow: [] },
						{ from: 'infrastructure', allow: ['config'] },
					],
				},
			],
		},
	},
];