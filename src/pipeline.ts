/**
 * Generation Pipeline
 * 
 * Orchestrates the full generation flow: generate -> filter -> score -> rank
 */

import type { GeneratorConfig, ScoringContext, GenerationResult, SyllableTemplate } from './types'
import { generateFromAllTemplates } from './generation/template'
import { generateFromSyllables } from './generation/syllable'
import { generateExhaustive } from './generation/exhaustive'
import { passesPhontactics } from './filters/phonotactics'
import { passesPatternFilters } from './filters/patterns'
import { calculateFinalScore } from './scoring/combined'

/**
 * Generate and score all candidates based on the configuration
 */
export function generateCandidates(
	config: GeneratorConfig,
	context: ScoringContext
): GenerationResult[] {
	let candidates: Map<string, SyllableTemplate | undefined>

	// Generate based on mode
	switch (config.generationMode) {
		case 'template': {
			const templateMap = generateFromAllTemplates(config)
			context.templateMap = templateMap
			candidates = templateMap
			break
		}
		case 'syllable': {
			const words = generateFromSyllables(config)
			candidates = new Map(words.map(w => [w, undefined]))
			break
		}
		case 'hybrid': {
			// Combine template and syllable approaches
			const templateMap = generateFromAllTemplates(config)
			const syllableWords = generateFromSyllables(config)
			context.templateMap = templateMap

			candidates = new Map(templateMap)
			for (const word of syllableWords) {
				if (!candidates.has(word)) {
					candidates.set(word, undefined)
				}
			}
			break
		}
		case 'exhaustive':
		default: {
			const words = generateExhaustive(config.wordLength)
			candidates = new Map(words.map(w => [w, undefined]))
			break
		}
	}

	// Filter and score
	const results: GenerationResult[] = []

	for (const [word, template] of candidates) {
		// Apply phonotactic filter
		if (!passesPhontactics(word, config)) continue

		// Apply custom filters
		if (!passesPatternFilters(word, config)) continue

		// Calculate score
		const score = calculateFinalScore(word, config, context)

		// Check min score
		if (score < config.filters.minScore) continue

		results.push({ word, score, template })
	}

	// Sort by score descending
	results.sort((a, b) => b.score - a.score)

	return results
}

/**
 * Get statistics about the generation results
 */
export function getResultStats(results: GenerationResult[], topN: number) {
	const top = results.slice(0, topN)

	// Template breakdown
	const templateCounts = new Map<string, number>()
	for (const { template } of top) {
		if (template) {
			templateCounts.set(template, (templateCounts.get(template) ?? 0) + 1)
		}
	}

	return {
		totalCandidates: results.length,
		topCount: top.length,
		highestScore: top[0]?.score ?? null,
		lowestScore: top[top.length - 1]?.score ?? null,
		templateBreakdown: templateCounts,
	}
}

