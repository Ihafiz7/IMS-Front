import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../utils/constants';
import { TokenService } from './token.service';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  constructor(
    private http: HttpClient,
    private tokenService: TokenService
  ) {}

  private getHeaders(includeAuth: boolean = true): HttpHeaders {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });

    if (includeAuth) {
      const token = this.tokenService.getToken();
      if (token) {
        headers = headers.set('Authorization', `Bearer ${token}`);
      }
    }

    return headers;
  }

  get<T>(endpoint: string, params?: any, includeAuth: boolean = true): Observable<T> {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`;
    const options = {
      headers: this.getHeaders(includeAuth),
      params: this.createParams(params)
    };
    return this.http.get<T>(url, options);
  }

  post<T>(endpoint: string, data: any, includeAuth: boolean = true): Observable<T> {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`;
    const options = {
      headers: this.getHeaders(includeAuth)
    };
    return this.http.post<T>(url, data, options);
  }

  put<T>(endpoint: string, data: any, includeAuth: boolean = true): Observable<T> {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`;
    const options = {
      headers: this.getHeaders(includeAuth)
    };
    return this.http.put<T>(url, data, options);
  }

  delete<T>(endpoint: string, includeAuth: boolean = true): Observable<T> {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`;
    const options = {
      headers: this.getHeaders(includeAuth)
    };
    return this.http.delete<T>(url, options);
  }

  patch<T>(endpoint: string, data: any, includeAuth: boolean = true): Observable<T> {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`;
    const options = {
      headers: this.getHeaders(includeAuth)
    };
    return this.http.patch<T>(url, data, options);
  }

  private createParams(params: any): HttpParams {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }
    return httpParams;
  }
}
