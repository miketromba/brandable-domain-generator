/**
 * Type definitions for the Brandable Domain Name Generator
 */

// ============================================================================
// CORE TYPES
// ============================================================================

export type ScoringMethod = 'bigram' | 'trigram' | 'positional'
export type GenerationMode = 'exhaustive' | 'template' | 'syllable' | 'hybrid'

/** Syllable template pattern (C = consonant, V = vowel) */
export type SyllableTemplate =
	| 'CVCV'
	| 'CVVC'
	| 'CCVC'
	| 'VCVC'
	| 'CVCC'
	| 'CCVV'
	| 'VCCV'

/** N-gram frequency map */
export type NgramMap = Map<string, number>

/** Raw n-gram entry from JSON file */
export type NgramEntry = [string, number]

// ============================================================================
// CONFIGURATION INTERFACES
// ============================================================================

export interface TemplateConfig {
	enabled: boolean
	/** Weight multiplier for this template (higher = ranked higher) */
	weight: number
}

export interface PhonotacticsConfig {
	enabled: boolean
	/** Valid starting consonant clusters */
	allowedOnsets: string[]
	/** Valid ending consonants/clusters */
	allowedCodas: string[]
	/** Clusters that should never appear anywhere */
	forbiddenClusters: string[]
	/** Maximum consecutive consonants allowed */
	maxConsonantRun: number
	/** Require at least one vowel */
	requireVowel: boolean
}

export interface ScoringConfig {
	/** Primary scoring method */
	method: ScoringMethod
	/** Use ^/$ tokens for position-aware n-grams */
	useStartEndTokens: boolean
	/** Blend weights for combining multiple scores (should sum to ~1.0) */
	weights: {
		ngramScore: number
		brandabilityScore: number
		templateBonus: number
		positionScore: number
	}
}

export interface BrandabilityConfig {
	enabled: boolean
	/** Bonus for "friendly/soft" consonants: l, m, n, r, v */
	softConsonantBonus: number
	/** Bonus for "sharp/techy" consonants: x, z, k, q */
	sharpConsonantBonus: number
	/** Bonus for starting with a vowel (often sounds friendly) */
	vowelStartBonus: number
	/** Penalty for letters that often feel awkward in brands */
	penaltyLetters: Record<string, number>
	/** Bonus letters that feel particularly brandable */
	bonusLetters: Record<string, number>
}

export interface SyllableConfig {
	/** Valid syllable onsets (consonants/clusters at start of syllable) */
	onsets: string[]
	/** Valid syllable nuclei (vowels/diphthongs) */
	nuclei: string[]
	/** Valid syllable codas (consonants at end of syllable, including empty) */
	codas: string[]
}

export interface MarkovConfig {
	enabled: boolean
	/** Chain length for Markov model (2 = bigram, 3 = trigram) */
	chainLength: number
	/** Corpus of brand names to learn patterns from */
	trainingCorpus: string[]
	/** Weight for Markov score when blending */
	scoreWeight: number
}

export interface FilterConfig {
	/** Minimum final score to include in output */
	minScore: number
	/** Exclude words that match these patterns (regex strings) */
	excludePatterns: string[]
	/** Only include words that match at least one of these patterns (empty = no filter) */
	includePatterns: string[]
	/** Exclude real English words (requires dictionary check) */
	excludeRealWords: boolean
}

export interface GeneratorConfig {
	// === OUTPUT SETTINGS ===
	/** Number of top results to output */
	topN: number
	/** Domain TLD to append */
	tld: string
	/** Word length to generate */
	wordLength: number

	// === GENERATION MODE ===
	/**
	 * Primary generation strategy:
	 * - 'exhaustive': Generate all possible combinations, then filter
	 * - 'template': Only generate words matching syllable templates
	 * - 'syllable': Build words from onset/nucleus/coda components
	 * - 'hybrid': Combine template + syllable approaches
	 */
	generationMode: GenerationMode

	// === TEMPLATE SETTINGS ===
	/** Configuration for each syllable template */
	templates: Record<SyllableTemplate, TemplateConfig>

	// === PHONOTACTIC RULES ===
	phonotactics: PhonotacticsConfig

	// === SCORING ===
	scoring: ScoringConfig

	// === BRANDABILITY ===
	brandability: BrandabilityConfig

	// === SYLLABLE COMPONENTS ===
	syllables: SyllableConfig

	// === MARKOV CHAIN ===
	markov: MarkovConfig

	// === FILTERING ===
	filters: FilterConfig
}

// ============================================================================
// SCORING CONTEXT
// ============================================================================

export interface MarkovModel {
	transitions: Map<string, Map<string, number>>
	startTokens: Map<string, number>
	endTokens: Map<string, number>
	chainLength: number
}

export interface PositionalModel {
	startFreqs: Map<string, number>
	endFreqs: Map<string, number>
	positionFreqs: Map<number, Map<string, number>>
}

export interface ScoringContext {
	ngrams: NgramMap
	ngramSize: number
	markovModel?: MarkovModel
	positionalModel?: PositionalModel
	templateMap?: Map<string, SyllableTemplate>
}

// ============================================================================
// GENERATION RESULTS
// ============================================================================

export interface GenerationResult {
	word: string
	score: number
	template?: SyllableTemplate
}

