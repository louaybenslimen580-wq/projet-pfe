import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Command, Query } from '../models';

@Injectable({
  providedIn: 'root'
})
export abstract class CqrsService<T> {
  protected http = inject(HttpClient);
  protected abstract endpoint: string;

  /**
   * EXECUTE A QUERY (READ OPERATIONS)
   */
  
  // Get All Entities (Query for list)
  getList(query?: Query): Observable<T[]> {
    let params = new HttpParams();
    if (query?.filters) {
      Object.entries(query.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }
    if (query?.page) params = params.set('page', query.page.toString());
    if (query?.pageSize) params = params.set('pageSize', query.pageSize.toString());

    return this.http.get<T[]>(`${environment.apiUrl}/${this.endpoint}`, { params });
  }

  // Get Single Entity (Query for one)
  getById(id: string): Observable<T> {
    return this.http.get<T>(`${environment.apiUrl}/${this.endpoint}/${id}`);
  }

  /**
   * EXECUTE A COMMAND (WRITE OPERATIONS)
   */

  // Create Entity (Add Command)
  create(entity: T): Observable<T> {
    return this.http.post<T>(`${environment.apiUrl}/${this.endpoint}`, entity);
  }

  // Update Entity (Put Command)
  update(id: string, entity: T): Observable<T> {
    return this.http.put<T>(`${environment.apiUrl}/${this.endpoint}/${id}`, entity);
  }

  // Delete Entity (Delete Command)
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/${this.endpoint}/${id}`);
  }
}
