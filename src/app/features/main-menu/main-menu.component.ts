import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../shared/models';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-main-menu',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './main-menu.component.html',
  styleUrls: ['./main-menu.component.css']
})
export class MainMenuComponent implements OnInit {
  currentUser: User | null = null;
  menuItems = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      description: 'Panel principal con estadísticas y resumen',
      icon: '📊',
      route: '/dashboard',
      color: 'primary'
    },
    {
      id: 'cargo',
      title: 'Gestión de Cargos',
      description: 'Administrar cargos, crear, editar y listar',
      icon: '💼',
      route: '/cargo',
      color: 'success'
    },
    {
      id: 'empleados',
      title: 'Gestión de Empleados',
      description: 'Administrar información de empleados',
      icon: '👥',
      route: '/empleados',
      color: 'info',
      disabled: true
    },
    {
      id: 'planillas',
      title: 'Planillas',
      description: 'Generar y gestionar planillas de pago',
      icon: '💰',
      route: '/planillas',
      color: 'warning',
      disabled: true
    },
    {
      id: 'reportes',
      title: 'Reportes',
      description: 'Generar reportes y estadísticas',
      icon: '📈',
      route: '/reportes',
      color: 'secondary',
      disabled: true
    },
    {
      id: 'configuracion',
      title: 'Configuración',
      description: 'Configuraciones del sistema',
      icon: '⚙️',
      route: '/configuracion',
      color: 'dark',
      disabled: true
    }
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {

  }

  ngOnInit(): void {

    this.loadUserData();
  }

  private loadUserData(): void {
 
    this.authService.currentUser$.subscribe({
      next: (user) => {
     
        this.currentUser = user;
      },
      error: (error) => {
        console.error('❌ Error cargando usuario en menú:', error);
      }
    });
  }

  onMenuItemClick(item: any): void {
    
    
    if (item.disabled) {
      console.log('⚠️ Opción deshabilitada:', item.title);
      return;
    }

    this.router.navigate([item.route]);
  }

  logout(): void {
   
    this.authService.logout();
  }

  getCardClass(item: any): string {
    const baseClass = 'menu-card';
    const colorClass = `card-${item.color}`;
    const disabledClass = item.disabled ? 'card-disabled' : '';
    
    return `${baseClass} ${colorClass} ${disabledClass}`.trim();
  }
}
