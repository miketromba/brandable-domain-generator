/**
 * Pattern-based filtering
 * 
 * Filters words based on include/exclude regex patterns.
 */

import type { GeneratorConfig } from '../types'

/**
 * Check if a word passes all pattern-based filters
 */
export function passesPatternFilters(word: string, config: GeneratorConfig): boolean {
	const { filters } = config
	const w = word.toLowerCase()

	// Check exclude patterns
	for (const pattern of filters.excludePatterns) {
		if (new RegExp(pattern, 'i').test(w)) {
			return false
		}
	}

	// Check include patterns (if any specified)
	if (filters.includePatterns.length > 0) {
		const matchesAny = filters.includePatterns.some(
			pattern => new RegExp(pattern, 'i').test(w)
		)
		if (!matchesAny) return false
	}

	return true
}

/**
 * Check if a word passes all configured filters (phonotactics + patterns)
 */
export function passesAllFilters(
	word: string,
	config: GeneratorConfig,
	passesPhontactics: (word: string, config: GeneratorConfig) => boolean
): boolean {
	return passesPhontactics(word, config) && passesPatternFilters(word, config)
}

