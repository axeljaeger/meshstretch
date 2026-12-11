/// <reference types="vitest/config" />

import path from 'node:path';
import babel from '@rolldown/plugin-babel';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig } from 'vite';

// `pnpm analyze` writes a bundle report next to the build output.
const analyze = process.env.ANALYZE === 'true';

export default defineConfig({
	// GitHub Pages serves the app from /<repo>/, see .github/workflows/deploy.yml.
	base: process.env.BASE_URL ?? '/',
	plugins: [
		react(),
		babel({ presets: [reactCompilerPreset()] }),
		analyze && visualizer({ filename: 'bundle-analysis.html' }),
	],
	test: {
		projects: [
			{
				extends: true,
				test: {
					name: 'unit',
					include: ['src/**/*.test.ts'],
					environment: 'node',
				},
			},
			{
				extends: true,
				// Runs the stories from .storybook as browser tests.
				// https://storybook.js.org/docs/writing-tests/integrations/vitest-addon
				plugins: [
					storybookTest({
						configDir: path.join(import.meta.dirname, '.storybook'),
					}),
				],
				test: {
					name: 'storybook',
					browser: {
						enabled: true,
						headless: true,
						provider: playwright(),
						instances: [{ browser: 'chromium' }],
					},
				},
			},
		],
	},
});
