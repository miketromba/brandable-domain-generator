/**
 * Brandability scoring
 * 
 * Scores words based on how "brandable" they feel, considering
 * letter aesthetics, consonant types, and starting sounds.
 */

import type { GeneratorConfig } from '../types'
import { isVowel } from '../generation/constants'

// Phoneme categories for brandability scoring
export const SOFT_CONSONANTS = new Set(['l', 'm', 'n', 'r', 'v'])
export const SHARP_CONSONANTS = new Set(['k', 'q', 'x', 'z'])

/**
 * Score a word for brandability based on config preferences
 */
export function scoreBrandability(word: string, config: GeneratorConfig): number {
	if (!config.brandability.enabled) return 0

	const { brandability } = config
	let score = 0
	const w = word.toLowerCase()

	if (w.length === 0) return 0

	// Soft consonant bonus
	if (brandability.softConsonantBonus > 0) {
		for (const ch of w) {
			if (SOFT_CONSONANTS.has(ch)) {
				score += brandability.softConsonantBonus
			}
		}
	}

	// Sharp consonant bonus
	if (brandability.sharpConsonantBonus > 0) {
		for (const ch of w) {
			if (SHARP_CONSONANTS.has(ch)) {
				score += brandability.sharpConsonantBonus
			}
		}
	}

	// Vowel start bonus
	if (brandability.vowelStartBonus > 0 && isVowel(w[0]!)) {
		score += brandability.vowelStartBonus
	}

	// Per-letter penalties
	for (const [letter, penalty] of Object.entries(brandability.penaltyLetters)) {
		const count = w.split('').filter(ch => ch === letter).length
		score += penalty * count
	}

	// Per-letter bonuses
	for (const [letter, bonus] of Object.entries(brandability.bonusLetters)) {
		const count = w.split('').filter(ch => ch === letter).length
		score += bonus * count
	}

	return score
}

