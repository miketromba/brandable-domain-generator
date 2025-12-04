/**
 * Syllable-based word generation
 * 
 * Builds words by combining onset + nucleus + coda components.
 */

import type { GeneratorConfig } from '../types'

/**
 * Generate words by combining syllable components
 * Filters to only produce words of the target length
 */
export function generateFromSyllables(config: GeneratorConfig): string[] {
	const { onsets, nuclei, codas } = config.syllables
	const targetLength = config.wordLength
	const results = new Set<string>()

	// Single syllable approach (onset + nucleus + coda = 4)
	for (const onset of onsets) {
		for (const nucleus of nuclei) {
			for (const coda of codas) {
				const word = onset + nucleus + coda
				if (word.length === targetLength) {
					results.add(word)
				}
			}
		}
	}

	// Two syllable approach
	// First syllable (onset1 + nucleus1) + Second syllable (onset2 + nucleus2)
	for (const onset1 of onsets) {
		for (const nucleus1 of nuclei) {
			const syl1 = onset1 + nucleus1
			if (syl1.length >= targetLength) continue

			for (const onset2 of onsets) {
				for (const nucleus2 of nuclei) {
					const syl2 = onset2 + nucleus2
					const word = syl1 + syl2
					if (word.length === targetLength) {
						results.add(word)
					}
				}
			}
		}
	}

	return [...results]
}

