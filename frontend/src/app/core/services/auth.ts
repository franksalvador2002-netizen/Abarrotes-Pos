import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginData {
  token: string;
  username: string;
  nombre: string;
  roles: string[];
  tipo: string;
}

export interface ApiResponse<T> {
  exito: boolean;
  mensaje: string;
  data: T;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly API = 'http://localhost:8080/api/auth';
  private readonly TOKEN_KEY = 'token';
  private readonly USER_KEY = 'user';

  private authState = new BehaviorSubject<boolean>(this.hasToken());

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}
  login(credentials: LoginRequest): Observable<ApiResponse<LoginData>> {
    return this.http.post<ApiResponse<LoginData>>(`${this.API}/login`, credentials).pipe(
      tap((res) => {
        if (res.exito && res.data?.token) {
          sessionStorage.setItem(this.TOKEN_KEY, res.data.token);
          sessionStorage.setItem(this.USER_KEY, JSON.stringify(res.data));
          this.authState.next(true);
        }
      }),
    );
  }
  isLoggedIn(): boolean {
  return !!sessionStorage.getItem(this.TOKEN_KEY);
  // o localStorage, según lo que estés usando
}

  logout(): void {
    sessionStorage.removeItem(this.TOKEN_KEY);
    sessionStorage.removeItem(this.USER_KEY);
    this.authState.next(false);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return sessionStorage.getItem(this.TOKEN_KEY);
  }

  getUser(): LoginData | null {
    const data = sessionStorage.getItem(this.USER_KEY);
    return data ? JSON.parse(data) : null;
  }

  private hasToken(): boolean {
    return !!sessionStorage.getItem(this.TOKEN_KEY);
  }
}
