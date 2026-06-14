import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { RoleListComponent } from './role-list.component';

const routes: Routes = [
  {
    path: '',
    component: RoleListComponent
  }
];

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    RoleListComponent
  ]
})
export class RoleModule { }
