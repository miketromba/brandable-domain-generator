/**
 * Template-based word generation
 * 
 * Generates words matching syllable patterns like CVCV, CVVC, etc.
 */

import type { GeneratorConfig, SyllableTemplate } from '../types'
import { VOWEL_CHARS, CONSONANT_CHARS } from './constants'

/**
 * Get the pattern of a word (e.g., "keli" -> "CVCV")
 */
export function getWordPattern(word: string): string {
	const vowels = new Set(['a', 'e', 'i', 'o', 'u'])
	return word
		.toLowerCase()
		.split('')
		.map(ch => (vowels.has(ch) ? 'V' : 'C'))
		.join('')
}

/**
 * Check if a word matches a specific template
 */
export function matchesTemplate(word: string, template: SyllableTemplate): boolean {
	return getWordPattern(word) === template
}

/**
 * Generate all words matching a specific template
 */
export function generateFromTemplate(template: SyllableTemplate): string[] {
	const results: string[] = []
	const positions = template.split('')

	function generate(pos: number, current: string): void {
		if (pos === positions.length) {
			results.push(current)
			return
		}

		const chars = positions[pos] === 'V' ? VOWEL_CHARS : CONSONANT_CHARS
		for (const ch of chars) {
			generate(pos + 1, current + ch)
		}
	}

	generate(0, '')
	return results
}

/**
 * Generate words from all enabled templates
 * Returns a Map of word -> template for scoring purposes
 */
export function generateFromAllTemplates(
	config: GeneratorConfig
): Map<string, SyllableTemplate> {
	const results = new Map<string, SyllableTemplate>()

	for (const [template, settings] of Object.entries(config.templates)) {
		if (!settings.enabled) continue

		const words = generateFromTemplate(template as SyllableTemplate)
		for (const word of words) {
			// Only add if not already present (avoid duplicates)
			if (!results.has(word)) {
				results.set(word, template as SyllableTemplate)
			}
		}
	}

	return results
}

