import { Injectable } from '@angular/core';
import { CqrsService } from './cqrs.service';
import { Role } from '../models';

@Injectable({
  providedIn: 'root'
})
export class RoleService extends CqrsService<Role> {
  protected override endpoint = 'roles';
}
