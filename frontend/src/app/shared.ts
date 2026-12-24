import {Component, Input, Output, EventEmitter} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {pretty} from './models';
@Component({selector:'app-nav',standalone:true,imports:[RouterLink,RouterLinkActive],template:`
<aside class="sidebar">
 <a routerLink="/dashboard" class="brand"><span class="brand-icon">W</span><span>Workshop<small>Service centre</small></span></a>
 <nav aria-label="Main navigation">
  <span class="nav-label">WORKSHOP</span>
  <a routerLink="/dashboard" routerLinkActive="active"><span class="nav-icon">▦</span> Dashboard</a>
  <a routerLink="/service-bookings" routerLinkActive="active"><span class="nav-icon">▣</span> Service bookings</a>
  <a routerLink="/job-cards" routerLinkActive="active"><span class="nav-icon">▤</span> Job cards</a>
  <span class="nav-label">MASTER DATA</span>
  <a routerLink="/customers" routerLinkActive="active"><span class="nav-icon">◎</span> Customers</a>
  <a routerLink="/vehicles" routerLinkActive="active"><span class="nav-icon">▱</span> Vehicles</a>
  <a routerLink="/technicians" routerLinkActive="active"><span class="nav-icon">⚙</span> Technicians</a>
  <span class="nav-label">REPORTS</span>
  <a routerLink="/reports" routerLinkActive="active"><span class="nav-icon">▥</span> Completed jobs</a>
 </nav>
</aside>`})
export class NavComponent {}
@Component({selector:'app-status',standalone:true,imports:[CommonModule],template:`<span class="status" [attr.data-status]="value"><span class="dot"></span>{{pretty(value)}}</span>`})
export class StatusComponent { @Input() value:unknown; pretty=pretty; }
@Component({selector:'app-confirm',standalone:true,template:`
<div class="overlay" role="presentation" (click)="cancel.emit()"><section class="confirm-panel" role="dialog" aria-modal="true" aria-label="Confirm deletion" (click)="$event.stopPropagation()">
 <h2>Delete {{name}}?</h2><p>This action permanently removes the record if no business rule or related record prevents deletion.</p>
 <div class="d-flex gap-2 justify-content-end"><button class="btn btn-outline-secondary" (click)="cancel.emit()">Cancel</button><button class="btn btn-danger" (click)="confirm.emit()">Delete record</button></div>
</section></div>`})
export class ConfirmComponent { @Input() name='record'; @Output() cancel=new EventEmitter<void>(); @Output() confirm=new EventEmitter<void>(); }
