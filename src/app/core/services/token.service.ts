import { Injectable } from '@angular/core';
import { DecodedToken } from '../models/auth.model';
import { STORAGE_KEYS } from '../utils/constants';
import jwtDecode from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class TokenService {
  getToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.TOKEN);
  }

  setToken(token: string): void {
    localStorage.setItem(STORAGE_KEYS.TOKEN, token);
  }

  removeToken(): void {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  }

  decodeToken(): DecodedToken | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      return jwtDecode<DecodedToken>(token);
    } catch {
      return null;
    }
  }

  getUsername(): string | null {
    const decoded = this.decodeToken();
    return decoded?.sub || null;
  }

  getRoles(): string[] {
    const decoded = this.decodeToken();
    return decoded?.roles || [];
  }

  isTokenExpired(): boolean {
    const decoded = this.decodeToken();
    if (!decoded) return true;

    const now = Date.now() / 1000;
    return decoded.exp < now;
  }

  getExpirationTime(): Date | null {
    const decoded = this.decodeToken();
    if (!decoded) return null;

    return new Date(decoded.exp * 1000);
  }

  clearAll(): void {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  }
}