import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Dashboard, EntityMap, JobCard, Resource } from './models';
@Injectable({providedIn:'root'})
export class ApiService {
 private http=inject(HttpClient);
 private base='/api';
 getAll<K extends Resource>(resource:K):Observable<EntityMap[K][]> { return this.http.get<EntityMap[K][]>(this.base+'/'+resource); }
 get<K extends Resource>(resource:K,id:number):Observable<EntityMap[K]> { return this.http.get<EntityMap[K]>(this.base+'/'+resource+'/'+id); }
 create<K extends Resource>(resource:K,record:EntityMap[K]):Observable<EntityMap[K]> { return this.http.post<EntityMap[K]>(this.base+'/'+resource,record); }
 update<K extends Resource>(resource:K,id:number,record:EntityMap[K]):Observable<EntityMap[K]> { return this.http.put<EntityMap[K]>(this.base+'/'+resource+'/'+id,record); }
 delete(resource:Resource,id:number):Observable<void> { return this.http.delete<void>(this.base+'/'+resource+'/'+id); }
 dashboard():Observable<Dashboard> { return this.http.get<Dashboard>(this.base+'/dashboard'); }
 completed():Observable<JobCard[]> { return this.http.get<JobCard[]>(this.base+'/dashboard/completed-jobs'); }
}
export function errorMessage(error:HttpErrorResponse):string { return error.status===0 ? 'Cannot connect to the backend. Start Spring Boot on port 8080.' : error.error?.message ?? 'Request failed. Check the backend connection.'; }
