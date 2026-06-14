import { Injectable } from '@angular/core';
import { CqrsService } from '../../core/services/cqrs.service';
import { User } from '../../core/models';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService extends CqrsService<User> {
  protected override endpoint = 'User'; // Matches the controller route "api/User"

  override create(entity: User): Observable<User> {
    const data = {
      username: entity.username,
      email: entity.email,
      password: entity.passwordHash,
      roleId: entity.roleId
    };
    return this.http.post<User>(`${environment.apiUrl}/${this.endpoint}`, data);
  }

  override update(id: string, entity: User): Observable<User> {
    const data: any = {
      username: entity.username,
      email: entity.email,
      roleId: entity.roleId
    };
    if (entity.passwordHash) {
      data.password = entity.passwordHash;
    }
    return this.http.put<User>(`${environment.apiUrl}/${this.endpoint}/${id}`, data);
  }
}
