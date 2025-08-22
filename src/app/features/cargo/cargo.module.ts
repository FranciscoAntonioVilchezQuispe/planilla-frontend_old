import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { CargoListComponent } from './cargo-list/cargo-list.component';
import { CargoFormComponent } from './cargo-form/cargo-form.component';
import { CargoDetailComponent } from './cargo-detail/cargo-detail.component';

const routes: Routes = [
  {
    path: '',
    component: CargoListComponent
  },
  {
    path: 'create',
    component: CargoFormComponent
  },
  {
    path: 'edit/:id',
    component: CargoFormComponent
  },
  {
    path: 'detail/:id',
    component: CargoDetailComponent
  }
];

@NgModule({
  declarations: [
    // Los componentes standalone no se declaran aquí
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild(routes),
    // Los componentes standalone se importan aquí
    CargoListComponent,
    CargoFormComponent,
    CargoDetailComponent
  ]
})
export class CargoModule { }