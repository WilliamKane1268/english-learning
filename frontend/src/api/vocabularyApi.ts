import apiClient from './client';
import type {
  FolderResponse,
  FolderDetailResponse,
  FolderCreateRequest,
  FolderUpdateRequest,
  FlashCardResponse,
  FlashCardCreateRequest,
  FlashCardUpdateRequest,
  FlashCardReviewRequest,
  VocabularyStatisticsResponse,
} from '@/types/vocabulary';

export const vocabularyApi = {
  // Vocabulary Folder operations (FolderVocabularyController)
  getVocabularyFolders: (accountId: string): Promise<FolderResponse[]> =>
    apiClient.get<FolderResponse[]>('/api/v1/flashcards', { params: { accountId } }).then(r => r.data),

  createVocabularyFolder: (accountId: string, request: FolderCreateRequest): Promise<FolderResponse> =>
    apiClient.post<FolderResponse>('/api/v1/flashcards/folders', request, { params: { accountId } }).then(r => r.data),

  getVocabularyFolderById: (accountId: string, folderId: string): Promise<FolderDetailResponse> =>
    apiClient.get<FolderDetailResponse>(`/api/v1/flashcards/folders/${folderId}`, { params: { accountId } }).then(r => r.data),

  updateVocabularyFolder: (accountId: string, folderId: string, request: FolderUpdateRequest): Promise<FolderResponse> =>
    apiClient.put<FolderResponse>(`/api/v1/flashcards/folders/${folderId}`, request, { params: { accountId } }).then(r => r.data),

  deleteVocabularyFolder: (accountId: string, folderId: string): Promise<void> =>
    apiClient.delete(`/api/v1/flashcards/folders/${folderId}`, { params: { accountId } }).then(r => r.data),

  getVocabularyStatistics: (accountId: string): Promise<VocabularyStatisticsResponse> =>
    apiClient.get<VocabularyStatisticsResponse>('/api/v1/flashcards/statistics', { params: { accountId } }).then(r => r.data),

  // FlashCard operations (FlashCardController)
  getFlashCards: (accountId: string, folderId: string): Promise<FlashCardResponse[]> =>
    apiClient.get<FlashCardResponse[]>(`/api/v1/flashcards/folders/${folderId}/cards`, { params: { accountId } }).then(r => r.data),

  createFlashCard: (accountId: string, folderId: string, request: FlashCardCreateRequest): Promise<FlashCardResponse> =>
    apiClient.post<FlashCardResponse>(`/api/v1/flashcards/folders/${folderId}/cards`, request, { params: { accountId } }).then(r => r.data),

  updateFlashCard: (accountId: string, folderId: string, cardId: string, request: FlashCardUpdateRequest): Promise<FlashCardResponse> =>
    apiClient.put<FlashCardResponse>(`/api/v1/flashcards/folders/${folderId}/cards/${cardId}`, request, { params: { accountId } }).then(r => r.data),

  deleteFlashCard: (accountId: string, folderId: string, cardId: string): Promise<void> =>
    apiClient.delete(`/api/v1/flashcards/folders/${folderId}/cards/${cardId}`, { params: { accountId } }).then(r => r.data),

  moveFlashCard: (
    accountId: string,
    folderId: string,
    cardId: string,
    targetFolderId: string
  ): Promise<FlashCardResponse> =>
    apiClient
      .patch<FlashCardResponse>(`/api/v1/flashcards/folders/${folderId}/cards/${cardId}/move`, null, {
        params: { accountId, targetFolderId },
      })
      .then(r => r.data),

  searchFlashCards: (accountId: string, folderId: string, keyword?: string): Promise<FlashCardResponse[]> =>
    apiClient.get<FlashCardResponse[]>(`/api/v1/flashcards/folders/${folderId}/cards/search`, {
      params: { accountId, keyword },
    }).then(r => r.data),

  // FlashCard Review operations (FlashCardReviewController)
  getDueFlashCards: (accountId: string, folderId?: string): Promise<FlashCardResponse[]> =>
    apiClient.get<FlashCardResponse[]>('/api/v1/flashcards/review/due', {
      params: { accountId, folderId },
    }).then(r => r.data),

  getDueFlashCardsCount: (accountId: string): Promise<{ dueCount: number }> =>
    apiClient.get<{ dueCount: number }>('/api/v1/flashcards/review/due/count', { params: { accountId } }).then(r => r.data),

  reviewFlashCard: (accountId: string, cardId: string, request: FlashCardReviewRequest): Promise<FlashCardResponse> =>
    apiClient.post<FlashCardResponse>(`/api/v1/flashcards/${cardId}/review`, request, { params: { accountId } }).then(r => r.data),

  // Convenient aliases matching shorter names
  getFolders(accountId: string) { return this.getVocabularyFolders(accountId); },
  createFolder(accountId: string, req: FolderCreateRequest) { return this.createVocabularyFolder(accountId, req); },
  getFolderById(accountId: string, id: string) { return this.getVocabularyFolderById(accountId, id); },
  updateFolder(accountId: string, id: string, req: FolderUpdateRequest) { return this.updateVocabularyFolder(accountId, id, req); },
  deleteFolder(accountId: string, id: string) { return this.deleteVocabularyFolder(accountId, id); },
  getStatistics(accountId: string) { return this.getVocabularyStatistics(accountId); },
  getCards(accountId: string, folderId: string) { return this.getFlashCards(accountId, folderId); },
  createCard(accountId: string, folderId: string, req: FlashCardCreateRequest) { return this.createFlashCard(accountId, folderId, req); },
  updateCard(accountId: string, folderId: string, cardId: string, req: FlashCardUpdateRequest) { return this.updateFlashCard(accountId, folderId, cardId, req); },
  deleteCard(accountId: string, folderId: string, cardId: string) { return this.deleteFlashCard(accountId, folderId, cardId); },
  moveCard(accountId: string, folderId: string, cardId: string, targetFolderId: string) { return this.moveFlashCard(accountId, folderId, cardId, targetFolderId); },
  searchCards(accountId: string, folderId: string, keyword?: string) { return this.searchFlashCards(accountId, folderId, keyword); },
  getDueCards(accountId: string, folderId?: string) { return this.getDueFlashCards(accountId, folderId); },
  getDueCount(accountId: string) { return this.getDueFlashCardsCount(accountId); },
  reviewCard(accountId: string, cardId: string, req: FlashCardReviewRequest) { return this.reviewFlashCard(accountId, cardId, req); },
};
