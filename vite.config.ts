import path from 'node:path';
import babel from '@rolldown/plugin-babel';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { playwright } from 'vite-plus/test/browser-playwright';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig, lazyPlugins } from 'vite-plus';

// `pnpm analyze` writes a bundle report next to the build output.
const analyze = process.env.ANALYZE === 'true';

export default defineConfig({
	// Oxfmt, Prettier-compatible. Keeps the code style the project had with Biome.
	fmt: {
		useTabs: true,
		printWidth: 80,
		singleQuote: true,
		ignorePatterns: ['pnpm-lock.yaml'],
	},
	// Oxlint. `typeCheck` makes `vp check` run the TypeScript checker too.
	lint: {
		plugins: ['typescript', 'react', 'jsx-a11y', 'import'],
		jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
		rules: { 'vite-plus/prefer-vite-plus-imports': 'error' },
		options: { typeAware: true, typeCheck: true },
	},
	// GitHub Pages serves the app from /<repo>/, see .github/workflows/deploy.yml.
	base: process.env.BASE_URL ?? '/',
	plugins: lazyPlugins(() => [
		react(),
		babel({ presets: [reactCompilerPreset()] }),
		analyze && visualizer({ filename: 'bundle-analysis.html' }),
	]),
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
