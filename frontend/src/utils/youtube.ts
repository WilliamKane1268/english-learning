import type { TestContentResponse, TestResponse } from '@/types/test';

/**
 * Extract 11-character YouTube video ID from standard YouTube URLs.
 */
export function extractYoutubeVideoId(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

export function isYoutubeUrl(url?: string | null): boolean {
  return !!extractYoutubeVideoId(url);
}

/**
 * Determine whether a READING test was generated from a PDF/Document via AI Generator.
 */
export function isDocumentAiTest(
  testDetail: TestResponse | null,
  contents: TestContentResponse[]
): boolean {
  if (!testDetail || testDetail.skillType !== 'READING') return false;

  try {
    const stored = JSON.parse(localStorage.getItem('el_pdf_generated_tests') || '[]');
    if (Array.isArray(stored) && stored.includes(testDetail.id)) {
      return true;
    }
  } catch {
    // ignore storage read error
  }

  const desc = (testDetail.description || '').toLowerCase();
  if (desc.includes('tài liệu pdf') || desc.includes('document') || desc.includes('file pdf')) {
    return true;
  }

  // Fallback check matching AiPromptBuilderImpl output for PDF Document generation
  if (
    testDetail.accessLevel === 'VIP' &&
    contents.length === 1 &&
    contents[0].title === 'Reading Passage' &&
    contents[0].questionType === 'MULTIPLE_CHOICE' &&
    !contents[0].mediaUrl
  ) {
    return true;
  }

  return false;
}
