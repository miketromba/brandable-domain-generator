# Improving the Brandable Domain Generator

A guide to the iterative tuning process for optimizing output quality.

## The Tuning Loop

```
┌─────────────────────────────────────────────────────────┐
│  1. GENERATE → 2. EVALUATE → 3. DIAGNOSE → 4. ADJUST   │
│                       ↑                          │      │
│                       └──────────────────────────┘      │
└─────────────────────────────────────────────────────────┘
```

Repeat until output quality is excellent.

---

## Step 1: Generate

Run the generator and capture output:

```bash
bun run src/generate.ts
```

Review the top 50-100 results. Look at both individual names AND the template breakdown.

---

## Step 2: Evaluate

Ask these questions about the output:

### Quality Checks
- [ ] Do these feel like real brand names?
- [ ] Are they pronounceable?
- [ ] Do they feel like word fragments (bad) or standalone names (good)?
- [ ] Is there variety in patterns, or is one template dominating?

### Red Flags
| Problem | Example | Cause |
|---------|---------|-------|
| English fragments | `ther`, `tion`, `ment` | N-gram score too high |
| All same pattern | 99% CVCV | Markov bias or template weights |
| Real words | `hero`, `line`, `near` | Missing exclusion filters |
| Unpronounceable | `bktr`, `xzyl` | Phonotactics disabled |

---

## Step 3: Diagnose

### Common Issues & Root Causes

**Issue: Output dominated by English text patterns**
- Root cause: N-gram scoring trained on English text rewards common substrings like "the", "and", "tion"
- Fix: Reduce `scoring.weights.ngramScore` (try 0.05-0.1)

**Issue: All names are the same pattern (e.g., all CVCV)**
- Root cause: Markov model trained on CVCV-heavy brand corpus
- Fix: Reduce `markov.scoreWeight` and/or boost other template weights

**Issue: Real words appearing in output**
- Root cause: Common words score high on multiple signals
- Fix: Add to `filters.excludePatterns` with `^word$` syntax

**Issue: Not enough variety**
- Root cause: Template weights unbalanced
- Fix: Boost underrepresented templates (VCVC, CVVC, CCVC, VCCV)

---

## Step 4: Adjust

Edit `src/config/overrides.ts`. Key levers:

### Scoring Weights (most impactful)

```typescript
scoring: {
  weights: {
    ngramScore: 0.05,       // LOW - English patterns hurt brandability
    brandabilityScore: 0.4, // HIGH - letter aesthetics matter
    templateBonus: 0.3,     // HIGH - syllable structure matters
    positionScore: 0.05,    // LOW - less important
  },
},
```

### Template Weights

```typescript
templates: {
  CVCV: { enabled: true, weight: 2.0 },  // Classic: keli, noro
  CVVC: { enabled: true, weight: 2.5 },  // Tech: kael, meed
  CCVC: { enabled: true, weight: 2.5 },  // Edgy: trak, brek
  VCVC: { enabled: true, weight: 2.8 },  // Friendly: alor, erim
  VCCV: { enabled: true, weight: 2.2 },  // Distinct: ello, armo
},
```

### Markov Weight

```typescript
markov: {
  scoreWeight: 0.3,  // Moderate - too high = all CVCV
},
```

### Exclusion Filters

```typescript
filters: {
  excludePatterns: [
    '^the',      // Prefix patterns
    'tion$',     // Suffix patterns  
    '^hero$',    // Exact word matches
  ],
},
```

---

## Tuning Strategies

### Strategy 1: Fix Dominant Patterns
If one pattern dominates (>90%), reduce its template weight OR reduce the signal that's boosting it (usually Markov or n-gram).

### Strategy 2: Boost Underrepresented Patterns
Want more VCVC names? Increase:
- `templates.VCVC.weight`
- `brandability.vowelStartBonus`

### Strategy 3: Filter Aggressively
When in doubt, add exclusion filters. It's better to filter out a good name than include a bad one.

### Strategy 4: Balance the Weights
The four scoring weights should sum to ~1.0 for interpretability:
- `ngramScore` + `brandabilityScore` + `templateBonus` + `positionScore` ≈ 1.0

---

## Target Metrics

A well-tuned system should produce:

| Metric | Target |
|--------|--------|
| Template variety | No single template > 85% |
| Real words in output | 0 |
| Pronounceable names | 100% |
| "Would use as brand" | >80% of top 50 |

---

## Example Tuning Session

**Before tuning:**
```
ther.ai, ethe.ai, tion.ai, othe.ai, ithe.ai...
```
Problem: English fragments dominating.

**Diagnosis:** N-gram score too high, rewarding common English trigrams.

**Adjustment:**
```typescript
ngramScore: 0.4 → 0.05  // Drastically reduce
```

**After tuning:**
```
vero.ai, tero.ai, sero.ai, lino.ai, helo.ai...
```
Result: Brandable names that feel like real startups.

---

## Quick Reference: Config Levers

| Lever | Effect |
|-------|--------|
| ↓ `ngramScore` | Less English-like, more invented |
| ↑ `brandabilityScore` | More aesthetic letter choices |
| ↑ `templateBonus` | Stronger syllable pattern influence |
| ↑ `markov.scoreWeight` | More like training corpus (brands) |
| ↑ template weight | More of that pattern in output |
| Add `excludePatterns` | Filter out specific words/patterns |

