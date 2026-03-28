import api from './axios';
import {
  AssignRoleRequest,
  AuthResponse,
  ChangePasswordRequest,
  CreateRoleRequest,
  ExpenseRequest,
  ExpenseResponse,
  FinancialSummaryResponse,
  LoginRequest,
  NoticeRequest,
  NoticeResponse,
  PageResponse,
  PaymentRequest,
  PaymentResponse,
  RegisterRequest,
  ReportFilterRequest,
  RoleResponse,
  UserContributionResponse,
  UserResponse,
  AuditTrailResponse,
  VerifyPaymentRequest,
  ApproveExpenseRequest,
  GenericResponse,
  CreateUserRequest,
  UserNotification,
} from '../types';
import { toLocalDateTime } from '../lib/date-util';

// ---------- AUTH ----------
export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<GenericResponse<AuthResponse>>('/auth/login', data);
    if (!response.data.success) throw new Error(response.data.message || 'Login failed');
    return response.data.data!;
  },

  register: async (data: RegisterRequest): Promise<void> => {
    const response = await api.post<GenericResponse<void>>('/auth/register', data);
    if (!response.data.success) throw new Error(response.data.message || 'Registration failed');
  },

  changePassword: async (data: ChangePasswordRequest): Promise<void> => {
    const response = await api.post<GenericResponse<void>>('/auth/change-password', data);
    if (!response.data.success) throw new Error(response.data.message);
  },

  resetPassword: async (email: string): Promise<void> => {
    const response = await api.post<GenericResponse<void>>('/auth/reset-password', { email });
    if (!response.data.success) throw new Error(response.data.message);
  },

  deleteAccount: async (userId: number): Promise<void> => {
    const response = await api.delete<GenericResponse<void>>(`/auth/delete/${userId}`);
    if (!response.data.success) throw new Error(response.data.message);
  },
};

// ---------- USERS ----------
export const userApi = {

  createUser: async (data: CreateUserRequest): Promise<UserResponse> => {
  const response = await api.post<GenericResponse<UserResponse>>('/users', data);
  if (!response.data.success) throw new Error(response.data.message);
  return response.data.data!;
},
  getAll: async (page = 0, size = 10): Promise<PageResponse<UserResponse>> => {
    const response = await api.get<GenericResponse<PageResponse<UserResponse>>>(`/users?page=${page}&size=${size}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  getById: async (id: number): Promise<UserResponse> => {
    const response = await api.get<GenericResponse<UserResponse>>(`/users/${id}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  getProfile: async (): Promise<UserResponse> => {
    const response = await api.get<GenericResponse<UserResponse>>('/users/profile');
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  search: async (query: string): Promise<UserResponse[]> => {
    const response = await api.get<GenericResponse<UserResponse[]>>(`/users/search?q=${query}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  enable: async (id: number): Promise<void> => {
    const response = await api.post<GenericResponse<void>>(`/users/${id}/enable`);
    if (!response.data.success) throw new Error(response.data.message);
  },

  disable: async (id: number): Promise<void> => {
    const response = await api.post<GenericResponse<void>>(`/users/${id}/disable`);
    if (!response.data.success) throw new Error(response.data.message);
  },
};

// ---------- ROLES ----------
export const roleApi = {
  getAll: async (page = 0, size = 10): Promise<PageResponse<RoleResponse>> => {
    const response = await api.get<GenericResponse<PageResponse<RoleResponse>>>(`/roles?page=${page}&size=${size}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  getActive: async (): Promise<RoleResponse[]> => {
    const response = await api.get<GenericResponse<RoleResponse[]>>('/roles/active');
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  getById: async (id: number): Promise<RoleResponse> => {
    const response = await api.get<GenericResponse<RoleResponse>>(`/roles/${id}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  create: async (data: CreateRoleRequest): Promise<RoleResponse> => {
    const response = await api.post<GenericResponse<RoleResponse>>('/roles', data);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  update: async (id: number, data: CreateRoleRequest): Promise<RoleResponse> => {
    const response = await api.put<GenericResponse<RoleResponse>>(`/roles/${id}`, data);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  delete: async (id: number): Promise<void> => {
    const response = await api.delete<GenericResponse<void>>(`/roles/${id}`);
    if (!response.data.success) throw new Error(response.data.message);
  },

  activate: async (id: number): Promise<void> => {
    const response = await api.post<GenericResponse<void>>(`/roles/${id}/activate`);
    if (!response.data.success) throw new Error(response.data.message);
  },

  deactivate: async (id: number): Promise<void> => {
    const response = await api.post<GenericResponse<void>>(`/roles/${id}/deactivate`);
    if (!response.data.success) throw new Error(response.data.message);
  },

  search: async (query: string): Promise<RoleResponse[]> => {
    const response = await api.get<GenericResponse<RoleResponse[]>>(`/roles/search?q=${query}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  assign: async (data: AssignRoleRequest): Promise<void> => {
    const response = await api.post<GenericResponse<void>>('/roles/assign', data);
    if (!response.data.success) throw new Error(response.data.message);
  },

  revoke: async (userId: number, roleId: number): Promise<void> => {
    const response = await api.delete<GenericResponse<void>>(`/roles/revoke/user/${userId}/role/${roleId}`);
    if (!response.data.success) throw new Error(response.data.message);
  },

  getUserRoles: async (userId: number): Promise<RoleResponse[]> => {
    const response = await api.get<GenericResponse<RoleResponse[]>>(`/roles/user/${userId}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  getRoleUsers: async (roleId: number): Promise<UserResponse[]> => {
    const response = await api.get<GenericResponse<UserResponse[]>>(`/roles/${roleId}/users`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },
};

// ---------- USER NOTIFICATIONS ----------
export const userNotificationApi = {
  getAll: async (userId: number, page = 0): Promise<PageResponse<UserNotification>> => {
    const response = await api.get<GenericResponse<PageResponse<UserNotification>>>(
      `/user-notifications/${userId}?page=${page}`
    );
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  markAsRead: async (id: number): Promise<void> => {
    const response = await api.put<GenericResponse>(
      `/user-notifications/${id}/mark-read`
    );
    if (!response.data.success) throw new Error(response.data.message);
  },

  getUnreadCount: async (userId: number): Promise<number> => {
  const response = await api.get<GenericResponse<{ unread: number }>>(
    `/user-notifications/${userId}/unread-count`
  );

  if (!response.data.success) {
    throw new Error(response.data.message);
  }

  return response.data.data?.unread ?? 0;
},
};

// ---------- PAYMENTS ----------
export const paymentApi = {
create: async (data: PaymentRequest): Promise<PaymentResponse> => {
  const payload = {
    ...data,
    paymentDate: toLocalDateTime(data.paymentDate),
  };

  const response = await api.post<GenericResponse<PaymentResponse>>('/payments', payload);

  if (!response.data.success) throw new Error(response.data.message);
  return response.data.data!;
},


  getAll: async (page = 0, size = 10): Promise<PageResponse<PaymentResponse>> => {
    const response = await api.get<GenericResponse<PageResponse<PaymentResponse>>>(`/payments?page=${page}&size=${size}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  getById: async (id: number): Promise<PaymentResponse> => {
    const response = await api.get<GenericResponse<PaymentResponse>>(`/payments/${id}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

getUserPayments: async (
  userId: number,
  page = 0,
  size = 10
): Promise<PageResponse<PaymentResponse>> => {

  const response = await api.get<GenericResponse<PageResponse<PaymentResponse>>>(
    `/payments/user/${userId}?page=${page}&size=${size}`
  );

  if (!response.data.success) throw new Error(response.data.message);

  return response.data.data!;
},

  getPending: async (): Promise<PaymentResponse[]> => {
    const response = await api.get<GenericResponse<PaymentResponse[]>>('/payments/pending');
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  verify: async (id: number, data: VerifyPaymentRequest): Promise<void> => {
    const response = await api.put<GenericResponse<void>>(`/payments/${id}/verify`, data);
    if (!response.data.success) throw new Error(response.data.message);
  },

  reject: async (id: number, data: VerifyPaymentRequest): Promise<void> => {
    const response = await api.put<GenericResponse<void>>(`/payments/${id}/reject`, data);
    if (!response.data.success) throw new Error(response.data.message);
  },

  cancel: async (id: number, remarks?: string): Promise<void> => {
    const response = await api.put<GenericResponse<void>>(`/payments/${id}/cancel`, { remarks });
    if (!response.data.success) throw new Error(response.data.message);
  },

  search: async (query: string): Promise<PaymentResponse[]> => {
    const response = await api.get<GenericResponse<PaymentResponse[]>>(`/payments/search?q=${query}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },
};

// ---------- EXPENSES ----------
export const expenseApi = {
create: async (data: ExpenseRequest): Promise<ExpenseResponse> => {
  const payload = {
    ...data,
    expenseDate: toLocalDateTime(data.expenseDate),
  };

  const response = await api.post<GenericResponse<ExpenseResponse>>('/expenses', payload);

  if (!response.data.success) throw new Error(response.data.message);
  return response.data.data!;
},


  getAll: async (page = 0, size = 10): Promise<PageResponse<ExpenseResponse>> => {
    const response = await api.get<GenericResponse<PageResponse<ExpenseResponse>>>(`/expenses?page=${page}&size=${size}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  getById: async (id: number): Promise<ExpenseResponse> => {
    const response = await api.get<GenericResponse<ExpenseResponse>>(`/expenses/${id}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  update: async (id: number, data: ExpenseRequest): Promise<ExpenseResponse> => {
    const response = await api.put<GenericResponse<ExpenseResponse>>(`/expenses/${id}`, data);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  delete: async (id: number): Promise<void> => {
    const response = await api.delete<GenericResponse<void>>(`/expenses/${id}`);
    if (!response.data.success) throw new Error(response.data.message);
  },

  approve: async (id: number, data: ApproveExpenseRequest): Promise<void> => {
    const response = await api.post<GenericResponse<void>>(`/expenses/${id}/approve`, data);
    if (!response.data.success) throw new Error(response.data.message);
  },

  getPending: async (): Promise<ExpenseResponse[]> => {
    const response = await api.get<GenericResponse<ExpenseResponse[]>>('/expenses/pending');
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  search: async (query: string): Promise<ExpenseResponse[]> => {
    const response = await api.get<GenericResponse<ExpenseResponse[]>>(`/expenses/search?q=${query}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },
};

// ---------- NOTICES ----------
export const noticeApi = {
create: async (data: NoticeRequest): Promise<NoticeResponse> => {
  const backendData = {
    ...data,
    expiryDate: data.expiryDate
      ? toLocalDateTime(data.expiryDate)
      : null,
  };

  const response = await api.post<GenericResponse<NoticeResponse>>(
    '/notices',
    backendData
  );

  if (!response.data.success) throw new Error(response.data.message);
  return response.data.data!;
},

  getAll: async (page = 0, size = 10): Promise<PageResponse<NoticeResponse>> => {
    const response = await api.get<GenericResponse<PageResponse<NoticeResponse>>>(`/notices?page=${page}&size=${size}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  getPublic: async (page: number): Promise<NoticeResponse[]> => {
    const response = await api.get<GenericResponse<NoticeResponse[]>>('/notices/public');
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  getById: async (id: number): Promise<NoticeResponse> => {
    const response = await api.get<GenericResponse<NoticeResponse>>(`/notices/${id}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

    // Get unread count for the logged-in user
  getUnreadCount: async (): Promise<{ unread: number }> => {
    const response = await api.get<GenericResponse<{ unread: number }>>(
      '/notices/unread-count'
    );
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  // Mark a notice as read
  markAsRead: async (id: number): Promise<void> => {
    const response = await api.post<GenericResponse<void>>(
      `/notices/${id}/read`
    );
    if (!response.data.success) throw new Error(response.data.message);
  },

  update: async (id: number, data: NoticeRequest): Promise<NoticeResponse> => {
    const backendData = {
      ...data,
      isPinned: data.pinned,
      pinned: undefined,
    };
    const response = await api.put<GenericResponse<NoticeResponse>>(`/notices/${id}`, backendData);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  delete: async (id: number): Promise<void> => {
    const response = await api.delete<GenericResponse<void>>(`/notices/${id}`);
    if (!response.data.success) throw new Error(response.data.message);
  },

  publish: async (id: number): Promise<void> => {
    const response = await api.post<GenericResponse<void>>(`/notices/${id}/publish`);
    if (!response.data.success) throw new Error(response.data.message);
  },

  unpublish: async (id: number): Promise<void> => {
    const response = await api.post<GenericResponse<void>>(`/notices/${id}/unpublish`);
    if (!response.data.success) throw new Error(response.data.message);
  },

  pin: async (id: number): Promise<void> => {
    const response = await api.post<GenericResponse<void>>(`/notices/${id}/pin`);
    if (!response.data.success) throw new Error(response.data.message);
  },

  unpin: async (id: number): Promise<void> => {
    const response = await api.post<GenericResponse<void>>(`/notices/${id}/unpin`);
    if (!response.data.success) throw new Error(response.data.message);
  },

  search: async (query: string): Promise<NoticeResponse[]> => {
    const response = await api.get<GenericResponse<NoticeResponse[]>>(`/notices/search?q=${query}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },
};

// ---------- REPORTS ----------
export const reportApi = {
  financialSummary: async (filters: ReportFilterRequest): Promise<FinancialSummaryResponse> => {
    const response = await api.post<GenericResponse<FinancialSummaryResponse>>('/reports/financial-summary', filters);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  userContribution: async (userId: number): Promise<UserContributionResponse> => {
    const response = await api.get<GenericResponse<UserContributionResponse>>(`/reports/user-contribution/${userId}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  // File downloads – no GenericResponse wrapper
  expenseReport: (filters: ReportFilterRequest) =>
    api.post<Blob>('/reports/expenses', filters, { responseType: 'blob' }),

  paymentReport: (filters: ReportFilterRequest) =>
    api.post<Blob>('/reports/payments', filters, { responseType: 'blob' }),

  monthlyReport: (year: number, month: number) =>
    api.get<Blob>(`/reports/monthly?year=${year}&month=${month}`, { responseType: 'blob' }),
};

// ---------- AUDIT TRAILS ----------
export const auditApi = {
 getAll: async (page = 0, size = 10): Promise<PageResponse<AuditTrailResponse>> => {
    const response = await api.get<GenericResponse<PageResponse<AuditTrailResponse>>>(`/audit-trail?page=${page}&size=${size}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  getUserAudits: async (userId: number, page = 0, size = 10): Promise<PageResponse<AuditTrailResponse>> => {
    const response = await api.get<GenericResponse<PageResponse<AuditTrailResponse>>>(`/audit-trail/user/${userId}?page=${page}&size=${size}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

getModuleAudits: async (module: string): Promise<AuditTrailResponse[]> => {
  const response = await api.get<GenericResponse<AuditTrailResponse[]>>(
    `/audit-trail/action/${module}` // <-- match backend endpoint
  );
  if (!response.data.success) throw new Error(response.data.message);
  return response.data.data!;
},


  search: async (query: string, page = 0, size = 10): Promise<PageResponse<AuditTrailResponse>> => {
    const response = await api.get<GenericResponse<PageResponse<AuditTrailResponse>>>(`/audit-trail/search?q=${query}&page=${page}&size=${size}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },

  getAuditById: async (id: number): Promise<AuditTrailResponse> => {
    const response = await api.get<GenericResponse<AuditTrailResponse>>(`/audit-trail/${id}`);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data!;
  },
};