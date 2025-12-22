export const API_CONFIG = {
  BASE_URL: 'http://localhost:8080/auth',
  ENDPOINTS: {
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    VALIDATE: '/api/auth/validate',
    REGISTER: '/api/register',
    FORGOT_PASSWORD: '/api/register/forgot-password',
    RESET_PASSWORD: '/api/register/reset-password',
    USERS: '/api/users',
    USER_ROLES: '/api/users/:id/roles',
  },
};

export const STORAGE_KEYS = {
  TOKEN: 'erp_auth_token',
  USER: 'erp_auth_user',
  REFRESH_TOKEN: 'erp_refresh_token',
};

export const ROLE_HIERARCHY = {
  SUPER_ADMIN: ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'STAFF', 'USER'],
  ADMIN: ['ADMIN', 'MANAGER', 'STAFF', 'USER'],
  MANAGER: ['MANAGER', 'STAFF'],
  STAFF: ['STAFF'],
  USER: ['USER']
};

export const ROUTE_PERMISSIONS = {
  '/dashboard': ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'STAFF', 'USER'],
  '/admin': ['SUPER_ADMIN', 'ADMIN'],
  '/admin/users': ['SUPER_ADMIN', 'ADMIN'],
  '/admin/settings': ['SUPER_ADMIN'],
  '/sales': ['SALES_MANAGER', 'SALES_STAFF'],
  '/purchase': ['PURCHASE_MANAGER', 'PURCHASE_STAFF'],
  '/inventory': ['INVENTORY_MANAGER', 'INVENTORY_STAFF'],
  '/hr': ['HR_MANAGER'],
  '/accounting': ['ACCOUNTANT'],
  '/reports': ['SUPER_ADMIN', 'ADMIN', 'MANAGER'],
};

export const PASSWORD_POLICY = {
  MIN_LENGTH: 8,
  REQUIRE_UPPERCASE: true,
  REQUIRE_LOWERCASE: true,
  REQUIRE_NUMBER: true,
  REQUIRE_SPECIAL: true,
  SPECIAL_CHARS: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};