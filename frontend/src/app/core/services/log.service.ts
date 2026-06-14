import { Injectable } from '@angular/core';
import { CqrsService } from '../../core/services/cqrs.service';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface LogAssignment {
  id: string;
  logId: string;
  assignedToUserId: string;
  assignedToUsername: string;
  assignedToRoleName: string;
  assignedByUserId: string;
  assignedByUsername: string;
  assignedAt: string;
}

export interface Log {
  id: string;
  message: string;
  level: string;
  timestamp: string;
  appId: string;
  userId?: string;
  assignments?: LogAssignment[];
}

@Injectable({
  providedIn: 'root'
})
export class LogService extends CqrsService<Log> {
  protected override endpoint = 'Log'; // Matches "api/Log"

  assign(logId: string, userId: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/${this.endpoint}/assign`, { logId, assignedToUserId: userId });
  }

  getMyAssignedLogs(): Observable<Log[]> {
    return this.http.get<Log[]>(`${environment.apiUrl}/${this.endpoint}/my-assigned`);
  }
}
