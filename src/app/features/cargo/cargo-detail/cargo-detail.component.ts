import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationService } from '../../../core/services/notification.service';
import { CargoDTO, EstadoEnum } from '../../../shared/models';
import { CargoService } from '../../../core/services/cargo.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-cargo-detail',
    imports: [FormsModule, ReactiveFormsModule,CommonModule],
  templateUrl: './cargo-detail.component.html',
  styleUrls: ['./cargo-detail.component.css']
})
export class CargoDetailComponent implements OnInit {
  cargo!: CargoDTO ;
  isLoading = false;
  cargoId: number=0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private cargoService: CargoService,
    private notificationService: NotificationService
  ) {
  
  }

  ngOnInit(): void {
   let Id = +this.route.snapshot.paramMap.get('id')!;
    console.log('CargoDetailComponent initialized with cargoId:', this.cargoId);
    this.loadCargo(Id);
    this.cargoId = Id;
  }

  private loadCargo(Id:number): void {
    this.isLoading = true;
    this.cargoService.obtenerPorId(Id)
    .pipe(finalize(()=> this.isLoading = false))
    .subscribe({
      next: (cargo: CargoDTO) => {
        console.log('Cargo loaded:', cargo);
        this.cargo = cargo;
console.log('Cargo details:', this.cargo);
      },
      error: (error) => {
        this.isLoading = false;
        this.notificationService.show('Error al cargar el cargo', 'error');
        this.router.navigate(['/cargo']);
      },complete: () => {
        this.isLoading = false;
      }
    });
  }

  editCargo(): void {
    this.router.navigate(['/cargo/edit', this.cargoId]);
  }

  goBack(): void {
    this.router.navigate(['/cargo']);
  }

  toggleEstado(): void {
    if (this.cargo?.idCargo) {
      this.cargoService.cambiarEstado(this.cargo.idCargo).subscribe({
        next: () => {
          this.notificationService.show('Estado cambiado exitosamente', 'success');
          this.loadCargo(this.cargoId); // Reload the cargo after changing status
        },
        error: (error) => {
          console.error('Error changing status:', error);
        }
      });
    }
  }

  getEstadoClass(): string {
    return this.cargo?.activo  ? 'status-active' : 'status-inactive';
  }

  getEstadoBadgeText(): string {
    return this.cargo?.activo ? 'Activo' : 'Inactivo';
  }
}