/**
 * Configuration presets for different brand styles
 */

import type { GeneratorConfig } from '../types'
import { DEFAULT_CONFIG } from './defaults'

/** Preset for soft, friendly brand names */
export const SOFT_BRAND_PRESET: Partial<GeneratorConfig> = {
	templates: {
		CVCV: { enabled: true, weight: 2.0 },
		CVVC: { enabled: true, weight: 1.5 },
		CCVC: { enabled: false, weight: 0 },
		VCVC: { enabled: true, weight: 1.8 },
		CVCC: { enabled: false, weight: 0 },
		CCVV: { enabled: false, weight: 0 },
		VCCV: { enabled: true, weight: 1.2 },
	},
	brandability: {
		enabled: true,
		softConsonantBonus: 0.3,
		sharpConsonantBonus: 0,
		vowelStartBonus: 0.15,
		penaltyLetters: { x: -0.3, z: -0.2, k: -0.1, q: -0.5 },
		bonusLetters: {
			l: 0.15,
			m: 0.12,
			n: 0.12,
			r: 0.1,
			v: 0.1,
			o: 0.15,
			a: 0.12,
		},
	},
}

/** Preset for sharp, techy brand names */
export const TECHY_BRAND_PRESET: Partial<GeneratorConfig> = {
	templates: {
		CVCV: { enabled: true, weight: 1.0 },
		CVVC: { enabled: true, weight: 1.2 },
		CCVC: { enabled: true, weight: 1.8 },
		VCVC: { enabled: false, weight: 0 },
		CVCC: { enabled: true, weight: 1.5 },
		CCVV: { enabled: true, weight: 1.0 },
		VCCV: { enabled: true, weight: 1.2 },
	},
	brandability: {
		enabled: true,
		softConsonantBonus: 0,
		sharpConsonantBonus: 0.25,
		vowelStartBonus: 0,
		penaltyLetters: { w: -0.2, y: -0.1 },
		bonusLetters: { x: 0.2, z: 0.18, k: 0.15, v: 0.12, i: 0.1, o: 0.08 },
	},
}

/** Deep merge a preset with the default config */
export function mergeConfig(preset: Partial<GeneratorConfig>): GeneratorConfig {
	return {
		...DEFAULT_CONFIG,
		...preset,
		templates: { ...DEFAULT_CONFIG.templates, ...preset.templates },
		phonotactics: {
			...DEFAULT_CONFIG.phonotactics,
			...preset.phonotactics,
		},
		scoring: {
			...DEFAULT_CONFIG.scoring,
			...preset.scoring,
			weights: {
				...DEFAULT_CONFIG.scoring.weights,
				...preset.scoring?.weights,
			},
		},
		brandability: {
			...DEFAULT_CONFIG.brandability,
			...preset.brandability,
			penaltyLetters: {
				...DEFAULT_CONFIG.brandability.penaltyLetters,
				...preset.brandability?.penaltyLetters,
			},
			bonusLetters: {
				...DEFAULT_CONFIG.brandability.bonusLetters,
				...preset.brandability?.bonusLetters,
			},
		},
		syllables: { ...DEFAULT_CONFIG.syllables, ...preset.syllables },
		markov: { ...DEFAULT_CONFIG.markov, ...preset.markov },
		filters: { ...DEFAULT_CONFIG.filters, ...preset.filters },
	}
}

