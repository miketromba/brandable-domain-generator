# Brandable 4-Letter `.ai` Domain Generator

Generate pronounceable, brandable 4-letter domain names using configurable syllable templates, phonotactic rules, n-gram scoring, and Markov chain learning.

## Quick Start

```bash
bun install
bun run src/generate.ts
```

Results are printed to console and saved to `out.txt`.

## Presets

```bash
bun run src/generate.ts --preset soft   # Friendly names: miro, lino, vero
bun run src/generate.ts --preset techy  # Sharp names: trak, skel, plox
```

---

## Exploration Guide

All configuration happens in `src/config/overrides.ts`. Edit, save, and re-run.

### 1. Change Output Size

```typescript
topN: 500,  // Show more/fewer results
```

### 2. Try Different Generation Modes

```typescript
generationMode: 'template',   // Only syllable patterns (recommended)
generationMode: 'syllable',   // Build from onset/nucleus/coda
generationMode: 'hybrid',     // Combine both
generationMode: 'exhaustive', // All 26⁴ combinations (slower)
```

### 3. Adjust Template Weights

Higher weight = more of that pattern in results. Set `enabled: false` to exclude.

```typescript
templates: {
  CVCV: { enabled: true, weight: 2.0 },  // keli, noro - boost these
  CVVC: { enabled: true, weight: 1.0 },  // kael, meed
  CCVC: { enabled: false, weight: 0 },   // plim, tral - exclude
  VCVC: { enabled: true, weight: 1.5 },  // alor, erim
  CVCC: { enabled: true, weight: 0.5 },  // bask, mint - reduce
  VCCV: { enabled: true, weight: 1.0 },  // armo, elki
},
```

### 4. Tune Scoring Weights

Control how much each signal affects ranking:

```typescript
scoring: {
  method: 'trigram',  // or 'bigram'
  weights: {
    ngramScore: 0.4,        // English-likeness
    brandabilityScore: 0.3, // Letter preferences
    templateBonus: 0.2,     // Pattern preference
    positionScore: 0.1,     // Start/end letter quality
  },
},
```

### 5. Adjust Brandability Feel

```typescript
brandability: {
  softConsonantBonus: 0.3,   // Boost l, m, n, r, v (friendly)
  sharpConsonantBonus: 0.0,  // Boost x, z, k, q (techy)
  vowelStartBonus: 0.1,      // Boost vowel-starting names
  penaltyLetters: { q: -0.5, j: -0.2 },
  bonusLetters: { o: 0.15, a: 0.1, k: 0.1 },
},
```

### 6. Add Brand Names to Learn From

```typescript
markov: {
  enabled: true,
  trainingCorpus: [
    // Add brands you like - the system learns their patterns
    'figma', 'notion', 'linear', 'vercel', 'stripe',
    'miro', 'loom', 'roku', 'kiva', 'vero',
  ],
},
```

### 7. Disable Features to Simplify

```typescript
markov: { enabled: false },        // Disable Markov learning
brandability: { enabled: false },  // Disable letter preferences
phonotactics: { enabled: false },  // Disable sound rules (not recommended)
```

---

## File Structure

```
src/
├── generate.ts              # Runner script
├── config/overrides.ts      # ← EDIT THIS for quick exploration
├── config/defaults.ts       # Default values for all settings
├── config/presets.ts        # Soft/techy presets
├── config/phonotactics-data.ts  # Allowed/forbidden sound clusters
└── scoring/, generation/, filters/  # Core algorithms
```

## Output

- Console: Ranked list with scores and template patterns
- `out.txt`: Just the domain names for bulk checking

---

## License

MIT
