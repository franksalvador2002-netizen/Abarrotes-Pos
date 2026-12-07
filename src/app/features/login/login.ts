import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  username = '';
  password = '';
  loading = false;
  error = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    if (this.authService.isLoggedIn()) {
    this.router.navigate(['/dashboard'], { replaceUrl: true });
  }
    
    
  }

  onSubmit(): void {
  if (!this.username.trim() || !this.password.trim()) {
    this.error = 'Usuario y contraseña son obligatorios';
    return;
  }

  this.loading = true;
  this.error = '';

  this.authService.login({
    username: this.username.trim(),
    password: this.password
  }).subscribe({
    next: (res) => {
      console.log('Login OK:', res);          // ← debe aparecer en consola
      this.loading = false;

      if (res?.exito && res?.data?.token) {
        this.router.navigateByUrl('/dashboard' , {replaceUrl:true});
      } else {
        this.error = res?.mensaje || 'Credenciales incorrectas';
      }
    },
    error: (err) => {
      console.error('Login ERROR:', err);     // ← si falla, aparece aquí
      this.loading = false;
      this.error = err?.error?.mensaje || err?.error?.message || 'Error al iniciar sesión';
    },
    complete: () => {
      console.log('Login complete');
      this.loading = false;
    }
  });
}
}