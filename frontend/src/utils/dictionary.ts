/**
 * Clean highlighted selection text: trim whitespace and surrounding punctuation.
 */
export function normalizeHighlightedText(rawText: string): string {
  return rawText
    .trim()
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Count words in cleaned selection.
 */
export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

/**
 * Extract the sentence from passageContent containing the selected word/phrase.
 */
export function extractExampleSentence(passage: string | null | undefined, target: string): string {
  if (!passage || !target) return '';
  const sentences = passage.split(/(?<=[.!?])\s+|\n+/);
  const lowerTarget = target.toLowerCase();
  const found = sentences.find((s) => s.toLowerCase().includes(lowerTarget));
  if (!found) return '';
  const trimmed = found.trim();
  return trimmed.length > 240 ? trimmed.slice(0, 237) + '...' : trimmed;
}

/**
 * Automatically look up Vietnamese meaning & audio URL using free public CORS APIs,
 * falling back cleanly without blocking FlashCard creation.
 */
export async function lookupVocabularyDetails(word: string): Promise<{
  meaning: string;
  audioUrl?: string;
  fallbackExample?: string;
}> {
  let meaning = '';
  let audioUrl: string | undefined;
  let fallbackExample: string | undefined;

  // 1. Vietnamese translation via MyMemory public API
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|vi`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      const translated = data?.responseData?.translatedText;
      if (
        typeof translated === 'string' &&
        translated.trim() &&
        translated.trim().toLowerCase() !== word.toLowerCase()
      ) {
        meaning = translated.trim();
      }
    }
  } catch {
    // Ignore network/timeout errors and fall back
  }

  // 2. Single-word English Dictionary API for pronunciation audio & fallback definition
  if (countWords(word) === 1) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.toLowerCase())}`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const entries = await res.json();
        const firstEntry = Array.isArray(entries) ? entries[0] : null;
        if (firstEntry) {
          const phonetics = Array.isArray(firstEntry.phonetics) ? firstEntry.phonetics : [];
          const withAudio = phonetics.find((p: { audio?: string }) => p.audio && p.audio.trim());
          if (withAudio?.audio) {
            audioUrl = withAudio.audio;
          }
          const meanings = Array.isArray(firstEntry.meanings) ? firstEntry.meanings : [];
          const firstDef = meanings[0]?.definitions?.[0];
          if (!meaning && firstDef?.definition) {
            meaning = firstDef.definition;
          }
          if (firstDef?.example) {
            fallbackExample = firstDef.example;
          }
        }
      }
    } catch {
      // Ignore dictionary lookup error
    }
  }

  if (!meaning) {
    meaning = 'Chưa có nghĩa (cập nhật trong mục Từ vựng)';
  }

  return { meaning, audioUrl, fallbackExample };
}
