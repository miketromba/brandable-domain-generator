/**
 * Default configuration values
 */

import type { GeneratorConfig } from '../types'
import {
	ALLOWED_ONSETS,
	ALLOWED_CODAS,
	FORBIDDEN_CLUSTERS,
	SYLLABLE_ONSETS,
	SYLLABLE_NUCLEI,
	SYLLABLE_CODAS,
	BRAND_CORPUS,
} from './phonotactics-data'

export const DEFAULT_CONFIG: GeneratorConfig = {
	// Output settings
	topN: 200,
	tld: 'ai',
	wordLength: 4,

	// Generation mode
	generationMode: 'template',

	// Template settings - all common 4-letter patterns
	templates: {
		CVCV: { enabled: true, weight: 1.5 },  // keli, noro, riva - extremely brandable
		CVVC: { enabled: true, weight: 1.3 },  // kael, meed, rool - smooth tech energy
		CCVC: { enabled: true, weight: 1.0 },  // plim, tral, skel - edgy, modern
		VCVC: { enabled: true, weight: 1.2 },  // alor, erim - vowel-led, soft & friendly
		CVCC: { enabled: true, weight: 0.8 },  // bask, mint - common but less brandable
		CCVV: { enabled: false, weight: 0.6 }, // bloo, glee - can work but often awkward
		VCCV: { enabled: true, weight: 1.0 },  // armo, elki - interesting midweight
	},

	// Phonotactic constraints
	phonotactics: {
		enabled: true,
		allowedOnsets: ALLOWED_ONSETS,
		allowedCodas: ALLOWED_CODAS,
		forbiddenClusters: FORBIDDEN_CLUSTERS,
		maxConsonantRun: 2,
		requireVowel: true,
	},

	// Scoring configuration
	scoring: {
		method: 'trigram',
		useStartEndTokens: true,
		weights: {
			ngramScore: 0.4,
			brandabilityScore: 0.3,
			templateBonus: 0.2,
			positionScore: 0.1,
		},
	},

	// Brandability scoring
	brandability: {
		enabled: true,
		softConsonantBonus: 0.15,   // l, m, n, r, v feel friendly
		sharpConsonantBonus: 0.10,  // x, z, k, q feel techy
		vowelStartBonus: 0.05,      // Starting with vowel feels approachable
		penaltyLetters: {
			q: -0.3,  // Almost always needs 'u', limiting
			x: -0.1,  // Can feel forced
			j: -0.1,  // Often awkward
			w: -0.05, // Sometimes heavy
		},
		bonusLetters: {
			o: 0.1,   // Rounded, friendly (think Miro, Sono)
			a: 0.08,  // Open, accessible
			i: 0.05,  // Clean, minimal
			e: 0.05,  // Common, natural
			k: 0.08,  // Sharp but clean
			v: 0.08,  // Modern, dynamic
			l: 0.06,  // Smooth, flowing
			r: 0.05,  // Strong but not harsh
		},
	},

	// Syllable components for syllable-based generation
	syllables: {
		onsets: SYLLABLE_ONSETS,
		nuclei: SYLLABLE_NUCLEI,
		codas: SYLLABLE_CODAS,
	},

	// Markov chain configuration
	markov: {
		enabled: true,
		chainLength: 3,
		scoreWeight: 0.2,
		trainingCorpus: BRAND_CORPUS,
	},

	// Filtering options
	filters: {
		minScore: -Infinity,
		excludePatterns: [],
		includePatterns: [],
		excludeRealWords: false,
	},
}

