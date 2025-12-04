/**
 * Combined scoring
 * 
 * Combines multiple scoring signals into a final score.
 */

import type { GeneratorConfig, ScoringContext } from '../types'
import { scoreWithNgrams } from './ngram'
import { scoreWithMarkov } from './markov'
import { scorePositional } from './positional'
import { scoreBrandability } from './brandability'

/**
 * Calculate the final combined score for a word
 */
export function calculateFinalScore(
	word: string,
	config: GeneratorConfig,
	context: ScoringContext
): number {
	const { weights } = config.scoring
	let totalScore = 0

	// N-gram score
	const ngramScore = scoreWithNgrams(
		word,
		context.ngrams,
		context.ngramSize,
		config.scoring.useStartEndTokens
	)
	totalScore += ngramScore * weights.ngramScore

	// Brandability score
	const brandScore = scoreBrandability(word, config)
	totalScore += brandScore * weights.brandabilityScore

	// Template bonus
	if (context.templateMap?.has(word)) {
		const template = context.templateMap.get(word)!
		const templateWeight = config.templates[template]?.weight ?? 1
		totalScore += templateWeight * weights.templateBonus
	}

	// Positional score
	if (context.positionalModel) {
		const posScore = scorePositional(word, context.positionalModel)
		totalScore += posScore * weights.positionScore
	}

	// Markov score (if enabled and model available)
	if (config.markov.enabled && context.markovModel) {
		const markovScore = scoreWithMarkov(word, context.markovModel)
		totalScore += markovScore * config.markov.scoreWeight
	}

	return totalScore
}

