/**
 * Brandable Domain Name Generator
 *
 * A highly configurable generator for 4-letter .ai domain names.
 * Edit the config below or use a preset to change behavior.
 *
 * Usage:
 *   bun run src/generate.ts
 *   bun run src/generate.ts --preset soft
 *   bun run src/generate.ts --preset techy
 *   bun run src/generate.ts --csv              # comma-delimited output for bulk checkers
 *   bun run src/generate.ts --preset soft --csv
 */

import type { GeneratorConfig, ScoringContext } from './types'
import {
	CONFIG_OVERRIDES,
	SOFT_BRAND_PRESET,
	TECHY_BRAND_PRESET,
	mergeConfig
} from './config'
import {
	loadNgramFrequencies,
	buildMarkovModel,
	buildPositionalModel
} from './scoring'
import { generateCandidates, getResultStats } from './pipeline'

// ============================================================================
// MAIN
// ============================================================================

async function main() {
	// Parse command-line args
	const args = process.argv.slice(2)
	let config: GeneratorConfig

	// Check for output format flags
	const csvOutput = args.includes('--csv')

	// Check for preset flags
	if (args.includes('--preset')) {
		const presetIndex = args.indexOf('--preset')
		const presetName = args[presetIndex + 1]?.toLowerCase()

		switch (presetName) {
			case 'soft':
				if (!csvOutput) console.log(
					'📦 Using SOFT BRAND preset (friendly, approachable names)\n'
				)
				config = mergeConfig({
					...SOFT_BRAND_PRESET,
					...CONFIG_OVERRIDES
				})
				break
			case 'techy':
				if (!csvOutput) console.log(
					'📦 Using TECHY BRAND preset (sharp, modern names)\n'
				)
				config = mergeConfig({
					...TECHY_BRAND_PRESET,
					...CONFIG_OVERRIDES
				})
				break
			default:
				if (!csvOutput) console.log(
					`⚠️  Unknown preset "${presetName}", using default config\n`
				)
				config = mergeConfig(CONFIG_OVERRIDES)
		}
	} else {
		config = mergeConfig(CONFIG_OVERRIDES)
	}

	// Log configuration summary (skip in CSV mode)
	if (!csvOutput) {
		console.log('🎛️  Configuration:')
		console.log(`   Mode: ${config.generationMode}`)
		console.log(
			`   Scoring: ${config.scoring.method} (start/end tokens: ${config.scoring.useStartEndTokens})`
		)
		console.log(`   Markov: ${config.markov.enabled ? 'enabled' : 'disabled'}`)
		console.log(
			`   Brandability: ${
				config.brandability.enabled ? 'enabled' : 'disabled'
			}`
		)
		console.log(
			`   Phonotactics: ${
				config.phonotactics.enabled ? 'enabled' : 'disabled'
			}`
		)
		console.log('')
	}

	// Load n-gram data
	const ngramFile =
		config.scoring.method === 'bigram' ? 'bigrams.json' : 'trigrams.json'
	const ngramSize = config.scoring.method === 'bigram' ? 2 : 3

	if (!csvOutput) console.log(`📊 Loading ${config.scoring.method} frequencies...`)
	const ngrams = await loadNgramFrequencies(`${import.meta.dir}/${ngramFile}`)
	if (!csvOutput) console.log(`   Loaded ${ngrams.size} n-gram entries.`)

	// Build scoring context
	const context: ScoringContext = {
		ngrams,
		ngramSize
	}

	// Build Markov model if enabled
	if (config.markov.enabled && config.markov.trainingCorpus.length > 0) {
		if (!csvOutput) console.log(
			`🔗 Building Markov model from ${config.markov.trainingCorpus.length} brand names...`
		)
		context.markovModel = buildMarkovModel(
			config.markov.trainingCorpus,
			config.markov.chainLength
		)
	}

	// Build positional model
	if (!csvOutput) console.log('📍 Building positional frequency model...')
	context.positionalModel = buildPositionalModel(ngrams, config.wordLength)

	// Generate candidates
	if (!csvOutput) console.log(
		`\n🚀 Generating ${config.wordLength}-letter candidates (mode: ${config.generationMode})...`
	)
	const startTime = performance.now()

	const results = generateCandidates(config, context)

	const elapsed = ((performance.now() - startTime) / 1000).toFixed(2)
	if (!csvOutput) console.log(
		`   Generated and scored ${results.length} candidates in ${elapsed}s`
	)

	// Get stats
	const stats = getResultStats(results, config.topN)
	const top = results.slice(0, config.topN)

	// Collect domains
	const domains = top.map(result => `${result.word}.${config.tld}`)

	// Output based on format
	if (csvOutput) {
		// Clean comma-delimited output for bulk domain checkers
		console.log(domains.join(','))
	} else {
		// Detailed output with scores
		console.log(`\n✨ Top ${top.length} brandable .${config.tld} domains:\n`)
		console.log('─'.repeat(50))

		for (let i = 0; i < top.length; i++) {
			const result = top[i]!
			const domain = domains[i]!
			const templateStr = result.template ? ` [${result.template}]` : ''
			const line = `${String(i + 1).padStart(3)}. ${domain.padEnd(
				12
			)} score: ${result.score.toFixed(3)}${templateStr}`
			console.log(line)
		}

		console.log('─'.repeat(50))

		// Write output file
		await Bun.write('out.txt', domains.join('\n'))
		console.log(`\n📝 Results written to out.txt`)
	}

	// Show stats (skip in CSV mode)
	if (!csvOutput) {
		console.log('\n📈 Score distribution:')
		console.log(`   Highest: ${stats.highestScore?.toFixed(3) ?? 'N/A'}`)
		console.log(`   Lowest:  ${stats.lowestScore?.toFixed(3) ?? 'N/A'}`)

		if (stats.templateBreakdown.size > 0) {
			console.log('\n📐 Template breakdown:')
			for (const [template, count] of [
				...stats.templateBreakdown.entries()
			].sort((a, b) => b[1] - a[1])) {
				const pct = ((count / top.length) * 100).toFixed(1)
				console.log(`   ${template}: ${count} (${pct}%)`)
			}
		}
	}
}

main().catch(err => {
	console.error('❌ Error:', err)
	process.exit(1)
})
