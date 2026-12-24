import {Component,inject,OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterLink} from '@angular/router';
import {ApiService,errorMessage} from './api.service';
import {Dashboard,JobCard,JobStatus,pretty} from './models';
import {StatusComponent} from './shared';
@Component({standalone:true,imports:[CommonModule,RouterLink,StatusComponent],template:`
<header class="page-head"><div><div class="eyebrow">WORKSHOP OVERVIEW</div><h1>Dashboard</h1><p>Monitor appointments, active jobs and promised delivery dates.</p></div><a class="btn btn-primary" routerLink="/service-bookings/new">+ New booking</a></header>
@if(error){<div class="alert alert-danger">{{error}} <button class="btn btn-sm btn-outline-danger ms-2" (click)="load()">Retry</button></div>}
@if(loading){<p class="loading">Loading workshop data…</p>}
@if(data;as d){
 <div class="metrics">
  <article class="metric"><span>Customers</span><strong>{{d.customers}}</strong><a routerLink="/customers">View customers →</a></article>
  <article class="metric"><span>Vehicles</span><strong>{{d.vehicles}}</strong><a routerLink="/vehicles">View vehicles →</a></article>
  <article class="metric"><span>Active jobs</span><strong>{{d.statusCounts.OPEN+d.statusCounts.IN_PROGRESS+d.statusCounts.ON_HOLD}}</strong><a routerLink="/job-cards">Manage jobs →</a></article>
  <article class="metric alert-metric"><span>Overdue jobs</span><strong>{{d.delayed.length}}</strong><a href="#alerts">View alerts ↓</a></article>
 </div>
 <div class="dashboard-grid">
  <section class="panel"><div class="section-head"><h2>Job status</h2><span>{{jobTotal(d)}} total jobs</span></div>
   @for(status of statuses;track status){<div class="bar-row"><app-status [value]="status"/><div class="bar-track"><div class="bar-fill" [attr.data-status]="status" [style.width.%]="jobTotal(d)?(d.statusCounts[status]/jobTotal(d)*100):0"></div></div><strong>{{d.statusCounts[status]}}</strong></div>}
  </section>
  <section class="panel estimate"><div class="section-head"><h2>Workshop summary</h2></div><span class="muted">Total estimated labour</span><div class="money">{{d.totalEstimate | currency:'INR':'symbol':'1.0-2'}}</div><div class="summary-lines"><div><span>Service bookings</span><b>{{d.bookings}}</b></div><div><span>Technicians</span><b>{{d.technicians}}</b></div><div><span>Completed / delivered</span><b>{{d.statusCounts.COMPLETED+d.statusCounts.DELIVERED}}</b></div></div><a routerLink="/reports">Completed jobs report →</a></section>
 </div>
 <section class="panel" id="alerts"><div class="section-head"><h2>Promised-date alerts</h2><span>Overdue & next 3 days</span></div>
  @for(j of d.delayed;track j.jobCardId){<a class="alert-row" [routerLink]="['/job-cards',j.jobCardId]"><span><b>{{j.jobCardNumber}}</b><small>Promised {{j.promisedDate}}</small></span><span class="status danger">Overdue</span></a>}
  @for(j of d.dueSoon;track j.jobCardId){<a class="alert-row" [routerLink]="['/job-cards',j.jobCardId]"><span><b>{{j.jobCardNumber}}</b><small>Promised {{j.promisedDate}}</small></span><app-status [value]="j.jobStatus"/></a>}
  @if(!d.delayed.length&&!d.dueSoon.length){<p class="empty">No overdue or upcoming job deadlines.</p>}
 </section>
 <section class="panel"><div class="section-head"><h2>Upcoming appointments</h2><a routerLink="/service-bookings">All bookings →</a></div>
  @for(b of d.upcomingBookings;track b.bookingId){<a class="alert-row" [routerLink]="['/service-bookings',b.bookingId]"><span><b>{{b.bookingNumber}}</b><small>{{b.preferredDate}} · {{b.complaint}}</small></span><app-status [value]="b.bookingStatus"/></a>}
  @if(!d.upcomingBookings.length){<p class="empty">No upcoming bookings.</p>}
 </section>
}
`})
export class DashboardComponent implements OnInit {
 private api=inject(ApiService); data?:Dashboard; error=''; loading=true; pretty=pretty;
 statuses:JobStatus[]=['OPEN','IN_PROGRESS','ON_HOLD','COMPLETED','DELIVERED'];
 ngOnInit(){this.load();}
 load(){this.loading=true;this.error='';this.api.dashboard().subscribe({next:d=>{this.data=d;this.loading=false;},error:e=>{this.error=errorMessage(e);this.loading=false;}});}
 jobTotal(d:Dashboard){return Object.values(d.statusCounts).reduce((a,b)=>a+b,0);}
}
@Component({standalone:true,imports:[CommonModule,RouterLink,StatusComponent],template:`
<header class="page-head"><div><div class="eyebrow">REPORTS</div><h1>Completed jobs</h1><p>Review completed and delivered workshop jobs.</p></div><button class="btn btn-outline-secondary" (click)="load()">Refresh</button></header>
@if(error){<div class="alert alert-danger">{{error}}</div>}
<section class="panel"><div class="section-head"><h2>{{jobs.length}} finished jobs</h2><strong>{{total | currency:'INR'}}</strong></div>
@if(loading){<p class="loading">Loading report…</p>} @else {
<div class="table-responsive"><table class="table align-middle"><thead><tr><th>Job card</th><th>Promised date</th><th>Labour estimate</th><th>Status</th></tr></thead><tbody>
@for(j of jobs;track j.jobCardId){<tr><td><a [routerLink]="['/job-cards',j.jobCardId]">{{j.jobCardNumber}}</a></td><td>{{j.promisedDate}}</td><td>{{j.labourEstimate|currency:'INR'}}</td><td><app-status [value]="j.jobStatus"/></td></tr>}
@empty{<tr><td colspan="4" class="empty">No completed jobs yet.</td></tr>}
</tbody></table></div>}
</section>`})
export class ReportComponent implements OnInit {
 private api=inject(ApiService);jobs:JobCard[]=[];error='';loading=true;
 get total(){return this.jobs.reduce((sum,j)=>sum+j.labourEstimate,0);}
 ngOnInit(){this.load();}
 load(){this.error='';this.loading=true;this.api.completed().subscribe({next:j=>{this.jobs=j;this.loading=false;},error:e=>{this.error=errorMessage(e);this.loading=false;}});}
}
