const WORDS_PER_MINUTE = 230;

/**
 * Rough reading time in whole minutes (at least 1) from a post's Markdown
 * source: drop fenced code, HTML tags and link targets, then count words at
 * ~230 wpm. Shared by the post page and its OG card so the two always agree.
 */
export function readingMinutes(markdown: string): number {
  const words = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .split(/\s+/)
    .filter((w) => /\w/.test(w)).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
