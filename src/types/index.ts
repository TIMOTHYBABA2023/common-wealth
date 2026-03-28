// ---------- Generic Response Wrapper ----------
export interface GenericResponse<T = any> {
  success: boolean; // Note: backend uses "isSuccess", but JSON property is "success"?
  message: string;
  httpStatus: string; // e.g. "OK", "CREATED", etc.
  data?: T; // The actual DTO is inside this field
}

// ---------- Enums (from backend) ----------
export enum PaymentStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export enum ExpenseCategory {
  OPERATIONAL = 'OPERATIONAL',
  ADMINISTRATIVE = 'ADMINISTRATIVE',
  MAINTENANCE = 'MAINTENANCE',
  UTILITIES = 'UTILITIES',
  SALARY = 'SALARY',
  MISCELLANEOUS = 'MISCELLANEOUS',
  EVENT = 'EVENT',
  WELFARE = 'WELFARE',
}

export enum NoticeType {
  GENERAL = 'GENERAL',
  URGENT = 'URGENT',
  EVENT = 'EVENT',
  MEETING = 'MEETING',
  ANNOUNCEMENT = 'ANNOUNCEMENT',
  WARNING = 'WARNING',
}

export enum RoleType {
  SUPER_ADMIN = 'SUPER_ADMIN',
  TECH_ADMIN = 'TECH_ADMIN',
  FIN_ADMIN = 'FIN_ADMIN',
  USER = 'USER',
}

// ---------- Response DTOs (exact match) ----------

export interface AuthResponse {
  token: string;
  type: string; // "Bearer"
  userId: number;
  email: string;
  firstname: string;
  lastname: string;
  roles: Set<RoleType>; // or string[] in JSON
}

export interface UserResponse {
  [x: string]: any;
  id: number;
  email: string;
  firstname?: string;
  lastname?: string;
  userName: string; // note: camelCase "userName", not "username"
  fullName?: string;
  phoneNumber?: string;
  passport?: string;
  remitanceBankName?: string;
  remitanceAccNumber?: string;
  enabled: boolean;
  createdAt: string;
  // The backend DTO may include more; we keep minimal for now.
}

export interface RoleResponse {
  id: number;
  name: RoleType;
  displayName: string;
  description: string;
  active: boolean;
  systemRole: boolean;
  code: string;
  createdDate: string;
  updatedDate: string;
  createdBy: string;
  updatedBy: string;
  version: number;
}

export interface PaymentResponse {
  id: number;
  userId: number;
  userEmail: string;
  userFullName: string;
  amount: number;
  paymentDate: string; // ISO LocalDateTime
  paymentReference: string;
  bankName: string;
  accountNumber: string;
  status: PaymentStatus;
  verified: boolean;
  verificationDate?: string;
  verifiedBy?: string;
  verificationRemarks?: string;
  description?: string;
  proofOfPaymentUrl?: string;
  createdDate: string;
  updatedDate: string;
  createdBy: string;
  updatedBy: string;
}

export interface ExpenseResponse {
  id: number;
  title: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  expenseDate: string;
  vendor: string;
  receiptNumber: string;
  receiptUrl?: string;
  approved: boolean;
  approvalDate?: string;
  approvedBy?: string;
  approvalRemarks?: string;
  createdDate: string;
  updatedDate: string;
  createdBy: string;
  updatedBy: string;
}

export interface NoticeResponse {
  id: number;
  title: string;
  content: string;
  type: NoticeType;
  published: boolean;
  publishDate?: string;
  expiryDate?: string;
  pinned: boolean;
  authorId: number;
  authorName: string;
  authorEmail: string;
  attachmentUrl?: string;
  viewCount: number;
  createdDate: string;
  updatedDate: string;
  createdBy: string;
  updatedBy: string;
}

export interface AuditTrailResponse {
  id: number;
  userId?: number;
  userEmail?: string;
  userFullName?: string;
  action: string;
  module: string;
  description: string;
  ipAddress?: string;
  userAgent?: string;
  createdDate: string; // LocalDateTime
  createdBy: string;
}

export interface FinancialSummaryResponse {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  pendingPayments: number;
  verifiedPayments: number;
  pendingExpenses: number;
  approvedExpenses: number;
  totalPaymentCount: number;
  totalExpenseCount: number;
  expensesByCategory: Record<string, number>; // Map<ExpenseCategory, BigDecimal>
  reportGeneratedAt: string;
  periodStart: string;
  periodEnd: string;
}

export interface UserContributionResponse {
  userId: number;
  userEmail: string;
  userFullName: string;
  totalContributions: number;
  verifiedContributions: number;
  pendingContributions: number;
  paymentCount: number;
  lastPaymentDate?: string;
  firstPaymentDate?: string;
}

export type UserNotification = {
  id: number;
  title: string;
  content: string;
  type: 'PAYMENT_VERIFIED' | 'PAYMENT_REJECTED' | 'ROLE_ASSIGNED' | 'ROLE_REMOVED' | 'GENERAL';
  isRead: boolean;
  createdDate: string; // ISO string
};

export interface UserRoleResponse {
  id: number;
  userId: number;
  userEmail: string;
  userFullName: string;
  roleId: number;
  roleName: string;
  roleDisplayName: string;
  assignedDate: string;
  assignedBy: string;
  revokedDate?: string;
  revokedBy?: string;
  active: boolean;
  remarks?: string;
}

// ---------- Paginated Response ----------
export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

// ---------- Request DTOs (inferred) ----------
export interface RegisterRequest {
  firstname: string;
  lastname: string;
  email: string;
  passport?: string;
  phoneNumber: string;
  remitanceBankName?: string;
  remitanceAccNumber?: string;
  userName: string; // note: camelCase "userName", not "username"
  password: string;
  roles: RoleType[]; // Set<RoleType> in Java → array in JSON
}

export interface CreateUserRequest {
  firstname: string;
  lastname: string;
  email: string;
  passport?: string;
  phoneNumber: string;
  remitanceBankName?: string;
  remitanceAccNumber?: string;
  userName: string;
  password: string;
  roles: RoleType[];
}

export interface LoginRequest {
  username?: string;
  email?: string;
  password: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export interface ResetPasswordRequest {
  email: string; // only email for requesting reset
}

export interface PaymentRequest {
  amount: number;
  userEmail: string; // added: backend requires userEmail
  paymentDate: string; // ISO LocalDateTime
  paymentReference: string;
  bankName?: string;
  accountNumber?: string;
  description?: string;
  proofOfPaymentUrl?: string;
}

export interface VerifyPaymentRequest {
  remarks: string; // required by backend (@NotBlank)
}

export interface ExpenseRequest {
  title: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  expenseDate: string;
  vendor?: string;
  receiptNumber?: string;
  receiptUrl?: string;
}

export interface ApproveExpenseRequest {
  remarks?: string; // optional, max 1000
}

export interface NoticeRequest {
  title: string;
  content: string;
  type: NoticeType;
  expiryDate?: string; // LocalDateTime
  pinned?: boolean; // backend uses isPinned
  attachmentUrl?: string;
}

export interface CreateRoleRequest {
  name: RoleType;
  displayName: string;
  description?: string;
  isActive?: boolean;
}

// Alias for update (same fields)
export type UpdateRoleRequest = CreateRoleRequest;

export interface AssignRoleRequest {
  userId: number;
  roleId: number;
  remarks?: string;
}

export interface ReportFilterRequest {
  startDate?: string;
  endDate?: string;
  userId?: number;
  reportType?: string; // e.g., "PDF", "EXCEL"
}

// New DTO for sending reports (optional, for future)
export interface SendReportRequest {
  email?: string;
  phoneNumber?: string;
  recipientName: string;
  subject?: string;
  message?: string;
}
