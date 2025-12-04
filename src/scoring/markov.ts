/**
 * Markov chain scoring
 * 
 * Learns patterns from a corpus of brand names and scores new words
 * based on how well they match those patterns.
 */

import type { MarkovModel } from '../types'

/**
 * Build a Markov model from a corpus of words
 */
export function buildMarkovModel(corpus: string[], chainLength: number): MarkovModel {
	const transitions = new Map<string, Map<string, number>>()
	const startTokens = new Map<string, number>()
	const endTokens = new Map<string, number>()

	for (const word of corpus) {
		const w = word.toLowerCase()

		// Track start tokens
		const start = w.slice(0, chainLength)
		startTokens.set(start, (startTokens.get(start) ?? 0) + 1)

		// Track end tokens
		const end = w.slice(-chainLength)
		endTokens.set(end, (endTokens.get(end) ?? 0) + 1)

		// Track transitions
		for (let i = 0; i <= w.length - chainLength; i++) {
			const state = w.slice(i, i + chainLength)
			const next = w[i + chainLength] ?? '$' // End token

			if (!transitions.has(state)) {
				transitions.set(state, new Map())
			}
			const stateTransitions = transitions.get(state)!
			stateTransitions.set(next, (stateTransitions.get(next) ?? 0) + 1)
		}
	}

	return { transitions, startTokens, endTokens, chainLength }
}

/**
 * Score a word using the Markov model
 */
export function scoreWithMarkov(word: string, model: MarkovModel): number {
	const w = word.toLowerCase()
	let score = 0

	// Check if start pattern is known
	const start = w.slice(0, model.chainLength)
	if (model.startTokens.has(start)) {
		score += Math.log(model.startTokens.get(start)! + 1)
	}

	// Check if end pattern is known
	const end = w.slice(-model.chainLength)
	if (model.endTokens.has(end)) {
		score += Math.log(model.endTokens.get(end)! + 1)
	}

	// Score transitions
	for (let i = 0; i <= w.length - model.chainLength; i++) {
		const state = w.slice(i, i + model.chainLength)
		const next = w[i + model.chainLength] ?? '$'

		if (model.transitions.has(state)) {
			const stateTransitions = model.transitions.get(state)!
			if (stateTransitions.has(next)) {
				score += Math.log(stateTransitions.get(next)! + 1)
			}
		}
	}

	return score
}

