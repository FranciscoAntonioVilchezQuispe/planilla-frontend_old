import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationService } from '../../../core/services/notification.service';
import { CargoDTO, EstadoEnum } from '../../../shared/models';
import { CargoService } from '../../../core/services/cargo.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cargo-form',
  standalone: true,
  imports: [CommonModule,
    FormsModule,ReactiveFormsModule], 
  templateUrl: './cargo-form.component.html',
  styleUrls: ['./cargo-form.component.css']
})
export class CargoFormComponent implements OnInit {
  cargoForm!: FormGroup;
  isLoading = false;
  isEditMode = false;
  isdisabled = false;
  cargoId: number | null = null;
  
  estadoOptions = [
    { value: EstadoEnum.ACTIVO, label: 'Activo' },
    { value: EstadoEnum.INACTIVO, label: 'Inactivo' }
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private cargoService: CargoService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.checkEditMode();
  }

  private initForm(): void {
    this.cargoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      estado: [EstadoEnum.ACTIVO, [Validators.required]]
    });
  }

  private checkEditMode(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.cargoId = +id;
      this.loadCargo(this.cargoId);
    }
  }

  private loadCargo(id: number): void {
    this.isLoading = true;
    this.cargoService.obtenerPorId(id).subscribe({
      next: (cargo: CargoDTO) => {
        this.cargoForm.patchValue({
          nombre: cargo.nombre,
          estado: cargo.activo ? EstadoEnum.ACTIVO : EstadoEnum.INACTIVO,
        });
        this.isLoading = false;
        this.isdisabled = true;
      },
      error: (error) => {
        this.isLoading = false;
        this.notificationService.show('Error al cargar el cargo', 'error');
        this.router.navigate(['/cargo']);
      }
    });
  }

  onSubmit(): void {
    if (this.cargoForm.valid && !this.isLoading) {
      this.isLoading = true;
      const cargoData: CargoDTO = this.cargoForm.value;

      if (this.isEditMode && this.cargoId) {
        this.cargoService.actualizar(this.cargoId, cargoData).subscribe({
          next: () => {
            this.notificationService.show('Cargo actualizado exitosamente', 'success');
            this.router.navigate(['/cargo']);
          },
          error: (error) => {
            this.isLoading = false;
            console.error('Error updating cargo:', error);
          }
        });
      } else {
        this.cargoService.crear(cargoData).subscribe({
          next: () => {
            this.notificationService.show('Cargo creado exitosamente', 'success');
            this.router.navigate(['/cargo']);
          },
          error: (error) => {
            this.isLoading = false;
            console.error('Error creating cargo:', error);
          }
        });
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.router.navigate(['/cargo']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.cargoForm.controls).forEach(key => {
      const control = this.cargoForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.cargoForm.get(fieldName);
    if (field?.errors && field?.touched) {
      const errors = field.errors;
      
      if (errors['required']) {
        return `${this.getFieldLabel(fieldName)} es requerido`;
      }
      if (errors['minlength']) {
        const requiredLength = errors['minlength'].requiredLength;
        return `${this.getFieldLabel(fieldName)} debe tener al menos ${requiredLength} caracteres`;
      }
      if (errors['maxlength']) {
        const maxLength = errors['maxlength'].requiredLength;
        return `${this.getFieldLabel(fieldName)} no puede exceder ${maxLength} caracteres`;
      }
      if (errors['min']) {
        return `${this.getFieldLabel(fieldName)} debe ser mayor o igual a ${errors['min'].min}`;
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      nombre: 'Nombre',
      descripcion: 'Descripción',
      salarioBase: 'Salario Base',
      estado: 'Estado'
    };
    return labels[fieldName] || fieldName;
  }
}