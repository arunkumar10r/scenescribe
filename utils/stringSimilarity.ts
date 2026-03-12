/**
 * Computes the Levenshtein edit distance between two strings.
 * Uses an optimised single-row DP approach — O(m*n) time, O(min(m,n)) space.
 */
export function levenshteinDistance(a: string, b: string): number {
  // Normalise: lowercase + collapse whitespace so minor casing / spacing
  // differences do not artificially inflate the distance.
  const s1 = a.toLowerCase().replace(/\s+/g, " ").trim();
  const s2 = b.toLowerCase().replace(/\s+/g, " ").trim();

  if (s1 === s2) return 0;
  if (s1.length === 0) return s2.length;
  if (s2.length === 0) return s1.length;

  // Keep the shorter string in the inner loop to minimise allocations.
  const [shorter, longer] = s1.length <= s2.length ? [s1, s2] : [s2, s1];

  let row = Array.from({ length: shorter.length + 1 }, (_, i) => i);

  for (let i = 1; i <= longer.length; i++) {
    let prev = i;
    for (let j = 1; j <= shorter.length; j++) {
      const val =
        longer[i - 1] === shorter[j - 1]
          ? row[j - 1]
          : 1 + Math.min(row[j - 1], row[j], prev);
      row[j - 1] = prev;
      prev = val;
    }
    row[shorter.length] = prev;
  }

  return row[shorter.length];
}

/**
 * Returns a normalised similarity score in [0, 1].
 * 1.0  = identical strings
 * 0.0  = completely different strings
 *
 * Similarity = 1 − ( editDistance / max(len(a), len(b)) )
 */
export function stringSimilarity(a: string, b: string): number {
  if (!a && !b) return 1;
  if (!a || !b) return 0;

  const maxLen = Math.max(
    a.toLowerCase().replace(/\s+/g, " ").trim().length,
    b.toLowerCase().replace(/\s+/g, " ").trim().length
  );
  if (maxLen === 0) return 1;

  const distance = levenshteinDistance(a, b);
  return 1 - distance / maxLen;
}

/**
 * Returns true when `candidate` is more than `threshold` (default 0.80)
 * similar to `reference`, meaning it should be considered a duplicate
 * and skipped to keep the Live Commentator dynamic.
 */
export function isTooSimilar(
  candidate: string,
  reference: string,
  threshold = 0.8
): boolean {
  if (!reference) return false;
  return stringSimilarity(candidate, reference) > threshold;
}
