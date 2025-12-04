/**
 * N-gram scoring
 * 
 * Scores words based on n-gram (bigram/trigram) frequency data.
 */

import type { NgramMap, NgramEntry } from '../types'

/**
 * Load n-gram frequencies from a JSON file
 */
export async function loadNgramFrequencies(path: string): Promise<NgramMap> {
	const file = Bun.file(path)
	const raw = await file.text()
	const data = JSON.parse(raw) as NgramEntry[]

	const map = new Map<string, number>()
	for (const [ngram, freq] of data) {
		map.set(ngram.toLowerCase(), freq)
	}
	return map
}

/**
 * Score a word using n-gram frequencies
 * 
 * @param word - The word to score
 * @param ngrams - N-gram frequency map
 * @param ngramSize - Size of n-grams (2 for bigram, 3 for trigram)
 * @param useStartEndTokens - Whether to use ^ and $ tokens for position awareness
 */
export function scoreWithNgrams(
	word: string,
	ngrams: NgramMap,
	ngramSize: number,
	useStartEndTokens: boolean
): number {
	let score = 0
	const w = word.toLowerCase()
	const SMALL_FREQ = 1 // Fallback for unseen n-grams

	if (useStartEndTokens) {
		// Add position-aware scoring with ^ and $ tokens
		const padded = '^' + w + '$'
		for (let i = 0; i <= padded.length - ngramSize; i++) {
			const ngram = padded.slice(i, i + ngramSize)
			const freq = ngrams.get(ngram) ?? SMALL_FREQ
			score += Math.log(freq)
		}
	} else {
		// Standard n-gram scoring
		for (let i = 0; i <= w.length - ngramSize; i++) {
			const ngram = w.slice(i, i + ngramSize)
			const freq = ngrams.get(ngram) ?? SMALL_FREQ
			score += Math.log(freq)
		}
	}

	return score
}

