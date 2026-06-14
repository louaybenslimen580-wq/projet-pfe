import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface StatItem {
  value: string;
  trend: string;
  percentage: number;
}

export interface DashboardStats {
  activeApps: StatItem;
  totalLogs: StatItem;
  errorRate: StatItem;
  avgUptime: StatItem;
  activityData: { label: string; value: number }[];
  recentLogs: {
    id: string;
    message: string;
    level: string;
    appName: string;
    time: string;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/dashboard`;

  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/stats`);
  }
}
