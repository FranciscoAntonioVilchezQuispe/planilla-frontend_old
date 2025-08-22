import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationService } from '../../../core/services/notification.service';
import { CargoDTO, PageResponse, EstadoEnum } from '../../../shared/models';
import { CONSTANTS } from '../../../core/config/constants';
import { CargoService } from '../../../core/services/cargo.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, catchError, Observable, of, switchMap, tap } from 'rxjs';


@Component({
  selector: 'app-cargo-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule], 
  templateUrl: './cargo-list.component.html',
  styleUrls: ['./cargo-list.component.css']
})
export class CargoListComponent implements OnInit {
  cargos$: Observable<PageResponse<CargoDTO>> = of();
  
  // Variables para mantener el estado actual
  currentPage = 0;
  pageSize = CONSTANTS.PAGINATION.DEFAULT_SIZE;
  selectedEstado: EstadoEnum = EstadoEnum.TODOS;
  
  // Subject para manejar los cambios en los filtros
  private filters$ = new BehaviorSubject<{estado: EstadoEnum, page: number, size: number}>({
    estado: this.selectedEstado,
    page: this.currentPage,
    size: this.pageSize
  });

  estadoOptions = [
    { value: EstadoEnum.TODOS, label: 'Todos' },
    { value: EstadoEnum.ACTIVO, label: 'Activo' },
    { value: EstadoEnum.INACTIVO, label: 'Inactivo' }
  ];

  constructor(
    private cargoService: CargoService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.cargos$ = this.filters$.pipe(
      switchMap(({estado, page, size}) => 
        this.cargoService.listar(estado, page, size).pipe(
          catchError(error => {
            console.error('Error cargando cargos:', error);
            return of({
              content: [],
              totalElements: 0,
              totalPages: 0,
              number: page,
              size: size,
              first: page === 0,
              last: false
            } as PageResponse<CargoDTO>);
          })
        )
      )
    );

  }

  onEstadoChange(): void {
    this.currentPage = 0;
    this.updateFilters();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.updateFilters();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 0;
    this.updateFilters();
  }

  private updateFilters(): void {
    this.filters$.next({
      estado: this.selectedEstado,
      page: this.currentPage,
      size: this.pageSize
    });
  }

  viewCargo(id: number): void {
    this.router.navigate(['/cargo/detail', id]);
  }

  editCargo(id: number): void {
    this.router.navigate(['/cargo/edit', id]);
  }

  createCargo(): void {
    this.router.navigate(['/cargo/create']);
  }

  toggleEstado(cargo: CargoDTO): void {
    if (cargo.idCargo) {
      this.cargoService.cambiarEstado(cargo.idCargo).subscribe({
        next: () => {
          this.notificationService.show('Estado cambiado exitosamente', 'success');
          this.updateFilters(); // Recargar la lista
        },
        error: (error) => {
          console.error('Error changing status:', error);
          this.notificationService.show('Error al cambiar el estado', 'error');
        }
      });
    }
  }

  getEstadoClass(estado: boolean): string {
    return estado ? 'status-active' : 'status-inactive';
  }

  getPaginationRange(totalPages: number): number[] {
    const range = [];
    const start = Math.max(0, this.currentPage - 2);
    const end = Math.min(totalPages - 1, this.currentPage + 2);
    
    for (let i = start; i <= end; i++) {
      range.push(i);
    }
    return range;
  }

  trackByCargo(index: number, cargo: CargoDTO): number {
    return cargo.idCargo || index;
  }
}