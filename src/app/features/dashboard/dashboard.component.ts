import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { User, CargoDTO, EstadoEnum } from '../../shared/models';
import { CargoService } from '../../core/services/cargo.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  totalCargos = 0;
  cargosActivos = 0;
  cargosInactivos = 0;
  isLoadingStats = false;
  ahora: Date = new Date();

  constructor(
    private authService: AuthService,
    private cargoService: CargoService,
    private router: Router
  ) {
 
  }

  ngOnInit(): void {
 
    this.loadUserData();
    this.loadStats();
  }

  private loadUserData(): void {
  
    this.authService.currentUser$.subscribe({
      next: (user) => {

        this.currentUser = user;
      },
      error: (error) => {
        console.error('❌ Error cargando usuario:', error);
      }
    });
  }

  private loadStats(): void {
   
    this.isLoadingStats = true;
    
    // Cargar estadísticas de cargos
 
    this.cargoService.listar(EstadoEnum.TODOS, 0, 1000).subscribe({
      next: (response) => {
       
        this.totalCargos = response.totalElements;
        this.cargosActivos = response.content.filter(c => c.activo).length;
        this.cargosInactivos = response.content.filter(c => !c.activo).length;
        this.isLoadingStats = false;
      },
      error: (error) => {
        console.error('❌ Error cargando estadísticas:', error);
        console.error('❌ Detalles del error:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          url: error.url,
          headers: error.headers
        });
        this.isLoadingStats = false;
      },
      complete: () => {
        
      }
    });
  }

  navigateToCargos(): void {
   
    this.router.navigate(['/cargo']);
  }

  navigateToCreateCargo(): void {
   
    this.router.navigate(['/cargo/create']);
  }

  logout(): void {
   
    this.authService.logout();
  }

  volverAlMenu(): void {
   
    this.router.navigate(['/main-menu']);
  }
}