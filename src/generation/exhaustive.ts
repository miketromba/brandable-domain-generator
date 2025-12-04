/**
 * Exhaustive word generation
 * 
 * Generates all possible combinations of letters for a given length.
 */

import { ALL_LETTERS } from './constants'

/**
 * Generate all possible words of a given length
 */
export function generateExhaustive(length: number): string[] {
	const results: string[] = []

	function generate(pos: number, current: string): void {
		if (pos === length) {
			results.push(current)
			return
		}

		for (const ch of ALL_LETTERS) {
			generate(pos + 1, current + ch)
		}
	}

	generate(0, '')
	return results
}

