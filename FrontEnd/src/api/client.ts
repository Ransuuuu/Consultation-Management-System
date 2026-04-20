// ============================================================
// DCMS Frontend → Backend API Client
// Place this file at: src/api/client.ts
// ============================================================

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('dcms_token');

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || `HTTP ${res.status}`);
  }

  return data;
}

export const authApi = {
  login: (email: string, password: string) =>
    request<{ success: boolean; token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  signup: (payload: {
    studentName: string;
    email: string;
    password: string;
    curriculumId?: number;
    yearLevel?: number;
    semester?: number;
  }) =>
    request('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),

  me: () => request<{ success: boolean; user: any }>('/auth/me'),

  changePassword: (currentPassword: string, newPassword: string) =>
    request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  forgotPassword: (email: string) =>
    request<{ success: boolean; message: string; tempPassword: string | null }>(
      '/auth/forgot-password',
      { method: 'POST', body: JSON.stringify({ email }) }
    ),
};

export const consultationsApi = {
  getAll: (filters?: {
    status?: string;
    studentId?: number;
    professorId?: number;
    startDate?: string;
    endDate?: string;
  }) => {
    const params = new URLSearchParams(filters as any).toString();
    return request<{ success: boolean; data: any[] }>(
      `/consultations${params ? '?' + params : ''}`
    );
  },

  getOne: (id: number) =>
    request<{ success: boolean; data: any }>(`/consultations/${id}`),

  create: (payload: {
    professorId: number;
    scheduleId: number;
    categoryId: number;
    subjectId?: number;
    specificConcern?: string;
    consultationDate: string;
  }) =>
    request('/consultations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateStatus: (id: number, status: string, cancellationReason?: string) =>
    request(`/consultations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, cancellationReason }),
    }),

  submitMinutes: (
    id: number,
    payload: {
      attendanceConfirmed: boolean;
      topicsDiscussed: string;
      resolutionStatus: string;
      followUpRequired?: boolean;
      followUpNotes?: string;
    }
  ) =>
    request(`/consultations/${id}/minutes`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMinutes: (id: number) =>
    request<{ success: boolean; data: any }>(`/consultations/${id}/minutes`),

  submitFeedback: (id: number, payload: { rating: number; feedback: string }) =>
    request(`/consultations/${id}/feedback`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const schedulesApi = {
  getAll: (filters?: {
    professorId?: number;
    date?: string;
    status?: string;
  }) => {
    const params = new URLSearchParams(filters as any).toString();
    return request<{ success: boolean; data: any[] }>(
      `/schedules${params ? '?' + params : ''}`
    );
  },

  create: (payload: {
    availableDate: string;
    startTime: string;
    endTime: string;
  }) =>
    request('/schedules', { method: 'POST', body: JSON.stringify(payload) }),

  cancel: (id: number, cancellationReason?: string) =>
    request(`/schedules/${id}/cancel`, {
      method: 'PATCH',
      body: JSON.stringify({ cancellationReason }),
    }),

  delete: (id: number) =>
    request(`/schedules/${id}`, { method: 'DELETE' }),
};

export const usersApi = {
  getAll: (filters?: { role?: string; isActive?: boolean }) => {
    const params = new URLSearchParams(filters as any).toString();
    return request<{ success: boolean; data: any[] }>(
      `/users${params ? '?' + params : ''}`
    );
  },

  getOne: (id: number) =>
    request<{ success: boolean; data: any }>(`/users/${id}`),

  create: (payload: {
    email: string;
    password: string;
    roleName: string;
    displayName: string;
    departmentId?: number;
    specialization?: string;
    adminLevel?: string;
    roleType?: string;
    curriculumId?: number;
    yearLevel?: number;
    semester?: number;
  }) =>
    request('/users', { method: 'POST', body: JSON.stringify(payload) }),

  update: (id: number, payload: Partial<any>) =>
    request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  resetPassword: (id: number, newPassword: string) =>
    request(`/users/${id}/reset-password`, {
      method: 'PATCH',
      body: JSON.stringify({ newPassword }),
    }),

  delete: (id: number) =>
    request(`/users/${id}`, { method: 'DELETE' }),
};

export const notificationsApi = {
  getAll: () =>
    request<{ success: boolean; data: any[] }>('/notifications'),

  getUnreadCount: () =>
    request<{ success: boolean; count: number }>('/notifications/unread-count'),

  markRead: (id: number) =>
    request(`/notifications/${id}/read`, { method: 'PATCH' }),

  markAllRead: () =>
    request('/notifications/read-all', { method: 'PATCH' }),
};

export const dashboardApi = {
  getStats: () =>
    request<{ success: boolean; data: any }>('/dashboard/stats'),

  getAuditLogs: (limit = 50, offset = 0) =>
    request<{ success: boolean; data: any[]; total: number }>(
      `/dashboard/audit-logs?limit=${limit}&offset=${offset}`
    ),
};

export const referenceApi = {
  getDepartments: () =>
    request<{ success: boolean; data: any[] }>('/departments'),

  getCourses: (departmentId?: number) =>
    request<{ success: boolean; data: any[] }>(
      `/courses${departmentId ? '?departmentId=' + departmentId : ''}`
    ),

  getCurricula: (courseId?: number) =>
    request<{ success: boolean; data: any[] }>(
      `/curricula${courseId ? '?courseId=' + courseId : ''}`
    ),

  getSubjects: (filters?: {
    curriculumId?: number;
    yearLevel?: number;
    semester?: number;
  }) => {
    const params = new URLSearchParams(filters as any).toString();
    return request<{ success: boolean; data: any[] }>(
      `/subjects${params ? '?' + params : ''}`
    );
  },

  getCategories: () =>
    request<{ success: boolean; data: any[] }>('/categories'),

  getProfessors: (departmentId?: number) =>
    request<{ success: boolean; data: any[] }>(
      `/professors${departmentId ? '?departmentId=' + departmentId : ''}`
    ),

  getStudents: () =>
    request<{ success: boolean; data: any[] }>('/students'),
};

export const reasonsApi = {
  getAll: () =>
    request<{ success: boolean; data: any[] }>('/admin/reasons'),

  create: (payload: {
    reason_title: string;
    category_name: string;
    severity_level: string;
  }) =>
    request('/admin/reasons', { method: 'POST', body: JSON.stringify(payload) }),

  update: (
    categoryId: number,
    payload: {
      reason_title?: string;
      category_name?: string;
      severity_level?: string;
      is_active?: boolean;
    }
  ) =>
    request(`/admin/reasons/${categoryId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
};

export const overridesApi = {
  getAll: () =>
    request<{ success: boolean; data: any[] }>('/admin/overrides'),

  review: (overrideId: number, approval_status: 'Approved' | 'Rejected') =>
    request(`/admin/overrides/${overrideId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ approval_status }),
    }),
};

export const tokenHelper = {
  save: (token: string) => localStorage.setItem('dcms_token', token),
  get:  ()              => localStorage.getItem('dcms_token'),
  clear: ()             => {
    localStorage.removeItem('dcms_token');
    localStorage.removeItem('dcms_user');
  },
};