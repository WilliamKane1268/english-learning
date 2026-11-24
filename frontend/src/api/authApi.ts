import apiClient, { tokenStorage } from './client';
import { parseJwt } from '@/utils/jwt';

export interface RefreshResponse {
  accessToken: string;
  tokenType: string;
}

export const authApi = {
  loginWithGoogleUrl: 'http://localhost:8080/oauth2/authorization/google',

  refreshToken: async (refreshToken: string): Promise<RefreshResponse> => {
    const res = await apiClient.post<RefreshResponse>('/api/v1/auth/refresh', { refreshToken });
    return res.data;
  },

  logout: async (): Promise<void> => {
    const refreshToken = tokenStorage.getRefreshToken();
    if (refreshToken) {
      try {
        await apiClient.post('/api/v1/auth/logout', { refreshToken });
      } catch {
        // ignore logout network errors
      }
    }
    tokenStorage.clearTokens();
  },

  getCurrentEmailFromToken: (): string | null => {
    const token = tokenStorage.getAccessToken();
    if (!token) return null;
    const payload = parseJwt(token);
    return payload?.sub || null;
  },
};
