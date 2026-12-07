import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService, LoginData } from '../../core/services/auth';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar implements OnInit {

  usuario: LoginData | null = null;
  mostrarMenu = false;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.usuario = this.authService.getUser();
  }

  toggleMenu(): void {
    this.mostrarMenu = !this.mostrarMenu;
  }

  cerrarSesion(): void {
    this.authService.logout();
  }
}