import apiClient from './client';
import type { TestLevel, TestResponse } from '@/types/test';

export interface AiGenerateYoutubeRequest {
  youtubeUrl: string;
  title: string;
  description: string;
  testLevel: TestLevel;
  questionCount: number;
  transcript?: string;
}

export interface AiGeneratePdfRequest {
  title: string;
  description: string;
  testLevel: TestLevel;
  questionCount: number;
}

export const aiGenerationApi = {
  generateTestFromYoutube: (req: AiGenerateYoutubeRequest): Promise<TestResponse> =>
    apiClient.post<TestResponse>('/api/v1/ai/videos/generate-test', req).then(res => res.data),

  generateTestFromPdf: (file: File, meta: AiGeneratePdfRequest): Promise<TestResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', meta.title);
    formData.append('description', meta.description);
    formData.append('testLevel', meta.testLevel);
    formData.append('questionCount', meta.questionCount.toString());

    return apiClient.post<TestResponse>('/api/v1/ai/documents/generate-test', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }).then(res => res.data);
  },
};
