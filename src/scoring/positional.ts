/**
 * Positional scoring
 * 
 * Scores words based on letter frequency at specific positions
 * (start, middle, end of word).
 */

import type { NgramMap, PositionalModel } from '../types'

/**
 * Build a positional frequency model from n-gram data
 */
export function buildPositionalModel(
	ngrams: NgramMap,
	wordLength: number
): PositionalModel {
	const startFreqs = new Map<string, number>()
	const endFreqs = new Map<string, number>()
	const positionFreqs = new Map<number, Map<string, number>>()

	// Initialize position maps
	for (let i = 0; i < wordLength; i++) {
		positionFreqs.set(i, new Map())
	}

	// Analyze n-grams for positional patterns
	for (const [ngram, freq] of ngrams) {
		// First letter frequency
		if (ngram.length >= 1) {
			const first = ngram[0]!
			startFreqs.set(first, (startFreqs.get(first) ?? 0) + freq)
		}

		// Last letter frequency
		if (ngram.length >= 1) {
			const last = ngram[ngram.length - 1]!
			endFreqs.set(last, (endFreqs.get(last) ?? 0) + freq)
		}
	}

	return { startFreqs, endFreqs, positionFreqs }
}

/**
 * Score a word based on positional letter frequencies
 */
export function scorePositional(word: string, model: PositionalModel): number {
	let score = 0
	const w = word.toLowerCase()

	if (w.length === 0) return 0

	// Score start letter
	const startFreq = model.startFreqs.get(w[0]!) ?? 1
	score += Math.log(startFreq)

	// Score end letter
	const endFreq = model.endFreqs.get(w[w.length - 1]!) ?? 1
	score += Math.log(endFreq)

	return score
}

