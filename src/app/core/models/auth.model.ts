export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    type: string;
    username: string;
    email: string;
    roles: Role[];
    expiresIn: string;
  };
  timestamp: string;
  path: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  confirmPassword: string;
  firstName?: string;
  lastName?: string;
}

export interface ResetPasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
  path: string;
}

export interface Role {
  id: number;
  name: string;
  description: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  enabled: boolean;
  roles: Role[];
  createdAt: string;
}

export interface CreateUserRequest {
  email: string;
  firstName?: string;
  lastName?: string;
  roles?: string[];
}

export interface DecodedToken {
  sub: string;
  roles: string[];
  exp: number;
  iat: number;
  iss: string;
}