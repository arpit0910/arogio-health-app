import { apiClient } from '../../services/api/client';

export type FamilyMember = {
  memberId: string;
  userId: string;
  fullName: string | null;
  username: string | null;
  role: 'admin' | 'member';
  status: 'pending' | 'accepted';
  relationLabel: string | null;
  shareMedicines: boolean;
  shareActivity: boolean;
  joinedAt: string | null;
};

export type PendingFamilyInvite = {
  memberId: string;
  familyId: string;
  familyName: string;
  relationLabel: string | null;
  invitedByName: string | null;
  invitedByUsername: string | null;
  createdAt: string;
};

export type MyFamilyResponse = {
  family: {
    id: string;
    name: string;
    inviteCode: string;
    myRole: 'admin' | 'member';
    myShareMedicines: boolean;
    myShareActivity: boolean;
  } | null;
  members: FamilyMember[];
  pendingInvites: PendingFamilyInvite[];
};

export type FamilyMemberOverview = {
  memberId: string;
  userId: string;
  fullName: string | null;
  username: string | null;
  role: 'admin' | 'member';
  relationLabel: string | null;
  isSelf: boolean;
  medicines: {
    shared: boolean;
    totalDoses: number;
    takenDoses: number;
    doses: { medicineId: string; name: string; time: string; amount: string; status: string }[];
  };
  activity: {
    shared: boolean;
    steps: number | null;
    stepGoal: number | null;
    activeMinutes: number | null;
    waterMl: number;
    waterGoalMl: number | null;
  };
};

export type FamilyOverviewResponse = {
  today: string;
  members: FamilyMemberOverview[];
};

export type FamilyWeeklyDigestMember = {
  memberId: string;
  userId: string;
  fullName: string | null;
  username: string | null;
  relationLabel: string | null;
  isSelf: boolean;
  medicines: {
    shared: boolean;
    takenDoses: number;
    scheduledDoses: number;
    adherencePercent: number | null;
    lowStockMedicines: { id: string; name: string; stock: number }[];
  };
  activity: {
    shared: boolean;
    avgDailySteps: number | null;
    activeDays: number;
    waterGoalDays: number;
  };
};

export type FamilyWeeklyDigestResponse = {
  weekStart: string;
  weekEnd: string;
  members: FamilyWeeklyDigestMember[];
};

export type FamilySosEvent = {
  id: string;
  triggeredByUserId: string;
  triggeredByName: string | null;
  triggeredByUsername: string | null;
  latitude: number | null;
  longitude: number | null;
  bloodGroup: string | null;
  message: string | null;
  createdAt: string;
};

export type UsernameAvailability = {
  username: string;
  valid: boolean;
  available: boolean;
};

export const familiesApi = {
  checkUsername: (username: string) =>
    apiClient.request<UsernameAvailability>({
      path: `/profile/username-available?username=${encodeURIComponent(username)}`,
    }),
  getMine: () => apiClient.request<MyFamilyResponse>({ path: '/families/mine' }),
  getOverview: () => apiClient.request<FamilyOverviewResponse>({ path: '/families/overview' }),
  getWeeklyDigest: () => apiClient.request<FamilyWeeklyDigestResponse>({ path: '/families/weekly-digest' }),
  createFamily: (name: string, relationLabel?: string) =>
    apiClient.request<MyFamilyResponse>({
      path: '/families',
      method: 'POST',
      body: { name, ...(relationLabel ? { relationLabel } : {}) },
    }),
  inviteByUsername: (username: string, relationLabel?: string) =>
    apiClient.request<MyFamilyResponse>({
      path: '/families/invite',
      method: 'POST',
      body: { username, ...(relationLabel ? { relationLabel } : {}) },
    }),
  joinByCode: (inviteCode: string, relationLabel?: string) =>
    apiClient.request<MyFamilyResponse>({
      path: '/families/join',
      method: 'POST',
      body: { inviteCode, ...(relationLabel ? { relationLabel } : {}) },
    }),
  respondInvite: (memberId: string, action: 'accept' | 'decline') =>
    apiClient.request<MyFamilyResponse>({
      path: `/families/invites/${memberId}/respond`,
      method: 'POST',
      body: { action },
    }),
  updateSharing: (prefs: { shareMedicines?: boolean; shareActivity?: boolean }) =>
    apiClient.request<MyFamilyResponse>({
      path: '/families/preferences',
      method: 'PATCH',
      body: prefs,
    }),
  removeMember: (memberId: string) =>
    apiClient.request<MyFamilyResponse>({
      path: `/families/members/${memberId}`,
      method: 'DELETE',
    }),
  registerPushToken: (token: string, platform: 'android' | 'ios' | 'web' = 'android') =>
    apiClient.request<{ saved: boolean }>({
      path: '/families/push-token',
      method: 'POST',
      body: { token, platform },
    }),
  triggerSos: (input: { latitude?: number; longitude?: number; message?: string }) =>
    apiClient.request<{ eventId: string; notifiedCount: number; createdAt: string }>({
      path: '/families/sos',
      method: 'POST',
      body: input,
    }),
  getRecentSos: () =>
    apiClient.request<{ events: FamilySosEvent[] }>({
      path: '/families/sos/recent',
    }),
  nudgeMember: (input: { targetUserId: string; medicineName: string; time: string }) =>
    apiClient.request<{ sent: boolean }>({
      path: '/families/nudge',
      method: 'POST',
      body: input,
    }),
};
