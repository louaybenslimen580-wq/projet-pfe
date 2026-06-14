import { Injectable } from '@angular/core';
import { CqrsService } from './cqrs.service';
import { Application } from '../models';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApplicationService extends CqrsService<Application> {
  protected override endpoint = 'App'; // Matches [Route("api/[controller]")] in AppController

  checkStatus(id: string): Observable<Application> {
    return this.http.post<Application>(`${environment.apiUrl}/${this.endpoint}/${id}/check-status`, {});
  }
}
