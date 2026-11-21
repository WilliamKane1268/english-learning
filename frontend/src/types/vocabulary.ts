export interface FolderResponse {
  id: string;
  folderName: string;
  createdAt: string;
  totalFlashCards: number;
}

export interface FolderDetailResponse {
  id: string;
  folderName: string;
  createdDate: string;
  flashCards: FlashCardResponse[];
}

export interface FlashCardResponse {
  id: string;
  word: string;
  meaning: string;
  example: string | null;
  audioUrl: string | null;
  imageUrl: string | null;
  reviewCount: number;
  intervalDays: number;
  nextReviewAt: string | null;
  lastReviewAt: string | null;
}

export interface FolderCreateRequest {
  folderName: string;
}

export interface FolderUpdateRequest {
  folderName: string;
}

export interface FlashCardCreateRequest {
  word: string;
  meaning: string;
  example?: string;
  audioUrl?: string;
  imageUrl?: string;
}

export interface FlashCardUpdateRequest {
  word: string;
  meaning: string;
  example?: string;
  audioUrl?: string;
  imageUrl?: string;
}

export type ReviewQuality = 'AGAIN' | 'HARD' | 'MEDIUM' | 'GOOD' | 'EASY';

export interface FlashCardReviewRequest {
  quality: ReviewQuality;
}

export interface FlashCardReviewResponse {
  id: string;
  word: string;
  meaning: string;
  intervalDays: number;
  reviewCount: number;
  nextReviewAt: string;
}

export interface VocabularyStatisticsResponse {
  totalFolders: number;
  totalFlashCards: number;
  dueFlashCards: number;
  reviewdFlashCards: number;
}
