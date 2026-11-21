export type Role = 'USER' | 'ADMIN';
export type SubscriptionPlan = 'FREE' | 'VIP';
export type AccountStatus = 'ACTIVE' | 'BANNED';

export interface AccountResponse {
  id: string;
  name: string;
  email: string;
  role: Role;
  subscriptionPlan: SubscriptionPlan;
  accountStatus: AccountStatus;
  createdAt: string;
  subscriptionExpiresAt: string | null;
}

export interface AccountUpdateRequest {
  name: string;
}

export interface AccountSubscriptionUpdateRequest {
  subscriptionPlan: SubscriptionPlan;
  subscriptionExpiresAt: string | null;
}
