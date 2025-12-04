/**
 * Scoring module
 */

export { loadNgramFrequencies, scoreWithNgrams } from './ngram'
export { buildMarkovModel, scoreWithMarkov } from './markov'
export { buildPositionalModel, scorePositional } from './positional'
export { scoreBrandability, SOFT_CONSONANTS, SHARP_CONSONANTS } from './brandability'
export { calculateFinalScore } from './combined'

