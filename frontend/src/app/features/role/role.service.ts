import { Injectable } from '@angular/core';
import { CqrsService } from '../../core/services/cqrs.service';
import { Role } from '../../core/models';

@Injectable({
  providedIn: 'root'
})
export class RoleService extends CqrsService<Role> {
  protected override endpoint = 'Role'; // Matches "api/Role"
}
