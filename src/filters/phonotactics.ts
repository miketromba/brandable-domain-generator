/**
 * Phonotactic filtering
 * 
 * Filters words based on English phonotactic rules (allowed sound combinations).
 */

import type { GeneratorConfig } from '../types'
import { isVowel, isConsonant } from '../generation/constants'

/**
 * Check if a word passes all phonotactic constraints
 */
export function passesPhontactics(word: string, config: GeneratorConfig): boolean {
	const { phonotactics } = config

	if (!phonotactics.enabled) return true
	if (word.length === 0) return false

	// Check vowel requirement
	if (phonotactics.requireVowel) {
		if (!word.split('').some(ch => isVowel(ch))) {
			return false
		}
	}

	// Check max consonant run
	let consonantRun = 0
	for (const ch of word) {
		if (isConsonant(ch)) {
			consonantRun++
			if (consonantRun > phonotactics.maxConsonantRun) {
				return false
			}
		} else {
			consonantRun = 0
		}
	}

	// Check forbidden clusters
	const wordLower = word.toLowerCase()
	for (const cluster of phonotactics.forbiddenClusters) {
		if (wordLower.includes(cluster)) {
			return false
		}
	}

	// Check allowed onsets (if word starts with consonants)
	const firstChar = word[0]!
	if (isConsonant(firstChar)) {
		let onset = ''
		for (const ch of word) {
			if (isConsonant(ch)) {
				onset += ch
			} else {
				break
			}
		}

		if (onset.length > 0 && !phonotactics.allowedOnsets.includes(onset)) {
			return false
		}
	}

	// Check allowed codas (if word ends with consonants)
	const reversed = word.split('').reverse().join('')
	const lastReversed = reversed[0]!
	if (isConsonant(lastReversed)) {
		let coda = ''
		for (const ch of reversed) {
			if (isConsonant(ch)) {
				coda = ch + coda // Prepend to maintain order
			} else {
				break
			}
		}

		if (coda.length > 0 && !phonotactics.allowedCodas.includes(coda)) {
			return false
		}
	}

	return true
}

