/**
 * Character set constants used throughout generation
 */

export const VOWELS = new Set(['a', 'e', 'i', 'o', 'u'])
export const CONSONANTS = new Set([
	'b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm',
	'n', 'p', 'q', 'r', 's', 't', 'v', 'w', 'x', 'y', 'z',
])

export const VOWEL_CHARS = 'aeiou'.split('')
export const CONSONANT_CHARS = 'bcdfghjklmnpqrstvwxyz'.split('')
export const ALL_LETTERS = 'abcdefghijklmnopqrstuvwxyz'

/** Check if a character is a vowel */
export function isVowel(char: string): boolean {
	return VOWELS.has(char.toLowerCase())
}

/** Check if a character is a consonant */
export function isConsonant(char: string): boolean {
	return CONSONANTS.has(char.toLowerCase())
}

