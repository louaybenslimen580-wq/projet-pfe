import { Injectable } from '@angular/core';
import { CqrsService } from './cqrs.service';
import { User } from '../models';

@Injectable({
  providedIn: 'root'
})
export class UserService extends CqrsService<User> {
  protected override endpoint = 'users';
}
