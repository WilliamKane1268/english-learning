import apiClient from './client';
import type { AccountResponse, AccountUpdateRequest, AccountSubscriptionUpdateRequest } from '@/types/account';
import type { PageResponse } from '@/types/common';

export const accountApi = {
  getAccountById: (id: string): Promise<AccountResponse> =>
    apiClient.get<AccountResponse>(`/api/v1/accounts/${id}`).then(r => r.data),

  getAccountByEmail: (email: string): Promise<AccountResponse> =>
    apiClient.get<AccountResponse>(`/api/v1/accounts/email/${encodeURIComponent(email)}`).then(r => r.data),

  updateAccount: (id: string, updateRequest: AccountUpdateRequest): Promise<AccountResponse> =>
    apiClient.put<AccountResponse>(`/api/v1/accounts/${id}`, updateRequest).then(r => r.data),

  getAllAccounts: (page = 0, size = 10): Promise<PageResponse<AccountResponse>> =>
    apiClient.get<PageResponse<AccountResponse>>('/api/v1/accounts', { params: { page, size } }).then(r => r.data),

  banAccount: (id: string): Promise<void> =>
    apiClient.patch(`/api/v1/accounts/ban/${id}`).then(r => r.data),

  unbanAccount: (id: string): Promise<void> =>
    apiClient.patch(`/api/v1/accounts/unban/${id}`).then(r => r.data),

  changeSubscriptionPlan: (id: string, request: AccountSubscriptionUpdateRequest): Promise<void> =>
    apiClient.patch(`/api/v1/accounts/subscription/${id}`, request).then(r => r.data),

  // Aliases for brevity
  getById(id: string) { return this.getAccountById(id); },
  getByEmail(email: string) { return this.getAccountByEmail(email); },
  update(id: string, req: AccountUpdateRequest) { return this.updateAccount(id, req); },
  getAll(page = 0, size = 10) { return this.getAllAccounts(page, size); },
  ban(id: string) { return this.banAccount(id); },
  unban(id: string) { return this.unbanAccount(id); },
  changeSubscription(id: string, req: AccountSubscriptionUpdateRequest) { return this.changeSubscriptionPlan(id, req); },
};
