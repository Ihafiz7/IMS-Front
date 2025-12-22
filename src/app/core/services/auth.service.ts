import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, map, catchError, throwError } from 'rxjs';
import { LoginRequest, AuthResponse, RegisterRequest, ApiResponse, User, ForgotPasswordRequest, ResetPasswordRequest, CreateUserRequest, DecodedToken } from '../models/auth.model';
import { CurrentUser } from '../models/user.model';
import { API_CONFIG, STORAGE_KEYS } from '../utils/constants';
import { TokenService } from './token.service';
import { HttpClient } from '@angular/common/http';
import jwtDecode from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<CurrentUser | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
    private tokenService: TokenService
  ) {
    this.loadStoredUser();
  }

  login(credentials: LoginRequest): Observable<CurrentUser> {
    return this.http.post<AuthResponse>(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.LOGIN}`,
      credentials
    ).pipe(
      map(response => {
        if (response.success && response.data.token) {
          const user = this.createUserFromToken(response.data.token, response.data);
          this.setCurrentUser(user);
          return user;
        }
        throw new Error('Login failed');
      }),
      catchError(error => {
        console.error('Login error:', error);
        return throwError(() => new Error('Invalid credentials'));
      })
    );
  }

  register(token: string, data: RegisterRequest): Observable<any> {
    return this.http.post<ApiResponse<User>>(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.REGISTER}/complete/${token}`,
      data
    );
  }

  forgotPassword(email: string): Observable<any> {
    const request: ForgotPasswordRequest = { email };
    return this.http.post<ApiResponse<any>>(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.FORGOT_PASSWORD}/${email}`,
      {}
    );
  }

  resetPassword(token: string, password: string, confirmPassword: string): Observable<any> {
    const request = { newPassword: password, confirmPassword };
    return this.http.post<ApiResponse<any>>(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.RESET_PASSWORD}/${token}`,
      request
    );
  }

  changePassword(data: ResetPasswordRequest): Observable<any> {
    return this.http.post<ApiResponse<any>>(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.REGISTER}/change-password`,
      data
    );
  }

  logout(): void {
    this.http.post<ApiResponse<any>>(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.LOGOUT}`,
      {}
    ).subscribe({
      next: () => {
        this.clearAuthData();
        this.router.navigate(['/auth/login']);
      },
      error: () => {
        this.clearAuthData();
        this.router.navigate(['/auth/login']);
      }
    });
  }

  createUser(request: CreateUserRequest): Observable<ApiResponse<User>> {
    return this.http.post<ApiResponse<User>>(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}`,
      request
    );
  }

  getUsers(): Observable<ApiResponse<User[]>> {
    return this.http.get<ApiResponse<User[]>>(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}`
    );
  }

  updateUserRoles(userId: number, roles: string[]): Observable<ApiResponse<User>> {
    return this.http.put<ApiResponse<User>>(
      `${API_CONFIG.BASE_URL}/api/users/${userId}/roles`,
      roles
    );
  }

  validateToken(): Observable<boolean> {
    return this.http.post<ApiResponse<boolean>>(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.VALIDATE}`,
      {}
    ).pipe(
      map(response => response.success),
      catchError(() => [false])
    );
  }

  getCurrentUser(): CurrentUser | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    const token = this.tokenService.getToken();
    if (!token) return false;

    try {
      const decoded = jwtDecode<DecodedToken>(token);
      const now = Date.now() / 1000;
      return decoded.exp > now;
    } catch {
      return false;
    }
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user ? user.hasRole(role) : false;
  }

  hasAnyRole(roles: string[]): boolean {
    const user = this.getCurrentUser();
    return user ? user.hasAnyRole(roles) : false;
  }

  isAdmin(): boolean {
    return this.hasAnyRole(['ADMIN', 'SUPER_ADMIN']);
  }

  private createUserFromToken(token: string, data: any): CurrentUser {
    const decoded = jwtDecode<DecodedToken>(token);
    
    return new CurrentUser({
      id: 0, // Would come from API
      username: data.username,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      roles: decoded.roles.map(role => role.replace('ROLE_', '')),
      token: token,
      expiresAt: new Date(decoded.exp * 1000)
    });
  }

  private setCurrentUser(user: CurrentUser): void {
    this.currentUserSubject.next(user);
    this.tokenService.setToken(user.token);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }

  private loadStoredUser(): void {
    const token = this.tokenService.getToken();
    const userJson = localStorage.getItem(STORAGE_KEYS.USER);

    if (token && userJson) {
      try {
        const userData = JSON.parse(userJson);
        const decoded = jwtDecode<DecodedToken>(token);
        const now = Date.now() / 1000;

        if (decoded.exp > now) {
          const user = new CurrentUser({
            ...userData,
            token: token,
            expiresAt: new Date(decoded.exp * 1000)
          });
          this.currentUserSubject.next(user);
        } else {
          this.clearAuthData();
        }
      } catch {
        this.clearAuthData();
      }
    }
  }

  private clearAuthData(): void {
    this.currentUserSubject.next(null);
    this.tokenService.removeToken();
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  }
}
