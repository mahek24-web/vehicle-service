import {Component,inject,OnDestroy,OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute,Router,RouterLink} from '@angular/router';
import {AbstractControl,FormArray,FormControl,FormGroup,FormsModule,ReactiveFormsModule,ValidatorFn,Validators} from '@angular/forms';
import {forkJoin,Subscription} from 'rxjs';
import {ApiService,errorMessage} from './api.service';
import {CONFIG,Field,PageConfig} from './record-config';
import {Resource,RecordItem,RESOURCES,pretty,today,JobCard,ServiceTask} from './models';
import {ConfirmComponent,StatusComponent} from './shared';

@Component({standalone:true,imports:[CommonModule,FormsModule,ReactiveFormsModule,RouterLink,ConfirmComponent,StatusComponent],template:`
<header class="page-head">
 <div><div class="eyebrow">{{resource==='job-cards'||resource==='service-bookings'?'WORKSHOP':'MASTER DATA'}}</div><h1>{{config.title}}</h1><p>{{config.description}}</p></div>
 <a class="btn btn-primary" [routerLink]="['/',resource,'new']">+ New {{config.singular}}</a>
</header>
@if(error){<div class="alert alert-danger" role="alert">{{error}} @if(!editing){<button class="btn btn-sm btn-outline-danger ms-2" (click)="reload()">Retry</button>}</div>}
@if(message){<div class="alert alert-success" role="status">{{message}}</div>}
@if(loading){<section class="panel"><p class="loading">Loading records…</p></section>}
@else if(pageMode==='list'){
 <section class="panel">
  <div class="section-head"><h2>All {{config.title.toLowerCase()}}</h2><span>{{filtered.length}} of {{records.length}} records</span></div>
  <div class="filter-row">
   <input class="form-control search" type="search" placeholder="Search records…" [(ngModel)]="search" aria-label="Search records">
   @if(statusField){<select class="form-select status-filter" [(ngModel)]="filter" aria-label="Filter status"><option value="">All statuses</option>@for(s of statusField.options;track s){<option [value]="s">{{pretty(s)}}</option>}</select>}
  </div>
  <div class="table-responsive"><table class="table align-middle records-table"><thead><tr>@for(col of config.columns;track col){<th>{{fieldLabel(col)}}</th>}<th>Actions</th></tr></thead>
  <tbody>@for(item of filtered;track id(item)){
   <tr>@for(col of config.columns;track col){<td>
    @if(col===config.code){<a class="record-link" [routerLink]="['/',resource,id(item)]">{{value(item,col)}}</a>}
    @else if(col.toLowerCase().includes('status')){<app-status [value]="value(item,col)"/>}
    @else if(col==='labourEstimate'){<span>{{numberValue(item,col)|currency:'INR'}}</span>}
    @else{<span>{{display(item,col)}}</span>}
   </td>}<td><a class="btn btn-sm btn-outline-secondary" [routerLink]="['/',resource,id(item)]">View</a></td></tr>
  }@empty{<tr><td [attr.colspan]="config.columns.length+1" class="empty">No records found. Add a record to get started.</td></tr>}</tbody></table></div>
 </section>
} @else {
 <a class="back-link" [routerLink]="['/',resource]">← Back to {{config.title.toLowerCase()}}</a>
 @if(editing){
  <section class="panel form-panel">
   <div class="section-head"><h2>{{current?'Edit '+config.singular:'Create '+config.singular}}</h2>@if(current){<span>{{value(current,config.code)}}</span>}</div>
   <form [formGroup]="form" (ngSubmit)="save()" novalidate>
    <div class="form-grid">
     @for(field of config.fields;track field.key){
      <div class="field" [class.wide]="field.type==='textarea'">
       <label [for]="field.key">{{field.label}} @if(field.required){<span class="required">*</span>}</label>
       @switch(field.type){
        @case('textarea'){<textarea class="form-control" [id]="field.key" [formControlName]="field.key" rows="3"></textarea>}
        @case('select'){<select class="form-select" [id]="field.key" [formControlName]="field.key"><option value="">Select {{field.label.toLowerCase()}}</option>@for(opt of options(field);track opt){<option [value]="opt">{{pretty(opt)}}</option>}</select>}
        @case('relation'){<select class="form-select" [id]="field.key" [formControlName]="field.key"><option [ngValue]="null">{{field.required?'Select '+field.label.toLowerCase():'Unassigned'}}</option>@for(opt of relationOptions(field);track opt.id){<option [ngValue]="opt.id">{{opt.label}}</option>}</select>}
        @default{<input class="form-control" [id]="field.key" [type]="field.type||'text'" [formControlName]="field.key" [attr.min]="field.min??null" [attr.max]="field.max??null" [attr.maxlength]="field.maxLength??null" [attr.step]="field.type==='number'?1:null">}
       }
       @if(fieldError(field.key)){<small class="error-text">{{fieldError(field.key)}}</small>}
      </div>
     }
    </div>
    @if(dateError){<p class="error-text">{{dateError}}</p>}
    @if(resource==='job-cards'){
     <div class="task-heading"><div><h3>Service tasks</h3><p>Enter labour charges and mark tasks complete before finishing the job.</p></div><button type="button" class="btn btn-outline-primary btn-sm" [disabled]="terminal||tasks.length>=30" (click)="addTask()">+ Add task</button></div>
     <div class="task-list">@for(task of tasks.controls;track task;let i=$index){
      <div class="task-row" [formGroup]="task">
       <div><label [for]="'desc'+i">Task description</label><input class="form-control" [id]="'desc'+i" formControlName="description" placeholder="e.g. Brake inspection" maxlength="200">@if(taskError(task,'description')){<small class="error-text">{{taskError(task,'description')}}</small>}</div>
       <div><label [for]="'charge'+i">Labour (₹)</label><input class="form-control" [id]="'charge'+i" type="number" formControlName="labourCharge" min="0" max="99999999.99" step="0.01">@if(taskError(task,'labourCharge')){<small class="error-text">{{taskError(task,'labourCharge')}}</small>}</div>
       <label class="task-check"><input type="checkbox" formControlName="completed" class="form-check-input"> Done</label>
       <button type="button" class="btn btn-sm btn-outline-danger" [disabled]="terminal||tasks.length===1" (click)="tasks.removeAt(i)" aria-label="Remove task">Remove</button>
      </div>
     }</div>
     <div class="total-strip"><span>Total labour estimate</span><strong>{{estimate|currency:'INR'}}</strong></div>
    }
    <div class="form-actions"><button type="button" class="btn btn-outline-secondary" (click)="cancelEdit()">Cancel</button><button class="btn btn-primary" type="submit" [disabled]="saving">{{saving?'Saving…':'Save '+config.singular}}</button></div>
   </form>
  </section>
 } @else if(current){ @if(current;as item){
  <section class="panel">
   <div class="section-head detail-head"><div><h2>{{value(item,config.code)}}</h2><p class="muted mb-0">{{config.singular | titlecase}} details</p></div>
    <div class="d-flex flex-wrap gap-2">@if(canEdit(item)){<button class="btn btn-primary" (click)="startEdit()">Edit</button>}
     @if(resource==='service-bookings'&&(value(item,'bookingStatus')==='BOOKED'||value(item,'bookingStatus')==='CONFIRMED')){<a class="btn btn-primary" [routerLink]="['/job-cards','new']" [queryParams]="{booking:id(item)}">Create job card</a>}
     @if(canDelete(item)){<button class="btn btn-outline-danger" (click)="confirming=true">Delete</button>}</div>
   </div>
   <dl class="detail-grid">@for(field of config.fields;track field.key){<div><dt>{{field.label}}</dt><dd>@if(field.key.toLowerCase().includes('status')){<app-status [value]="value(item,field.key)"/>}@else{<span>{{display(item,field.key)}}</span>}</dd></div>}</dl>
   @if(resource==='job-cards'){
    <h3>Service tasks</h3><div class="table-responsive"><table class="table"><thead><tr><th>Task</th><th>Labour charge</th><th>Completion</th></tr></thead><tbody>
     @for(task of jobTasks(item);track $index){<tr><td>{{task.description}}</td><td>{{task.labourCharge|currency:'INR'}}</td><td><app-status [value]="task.completed?'COMPLETED':'OPEN'"/></td></tr>}
    </tbody></table></div><div class="total-strip"><span>Total labour estimate</span><strong>{{numberValue(item,'labourEstimate')|currency:'INR'}}</strong></div>
   }
  </section>
 }} @else {<section class="panel"><p class="empty">Record unavailable.</p></section>}
}
@if(confirming){<app-confirm [name]="config.singular" (cancel)="confirming=false" (confirm)="remove()"/>}
`})
export class RecordsComponent implements OnInit,OnDestroy {
 private api=inject(ApiService);private route=inject(ActivatedRoute);private router=inject(Router);private sub?:Subscription;private request?:Subscription;
 resource:Resource='customers';config:PageConfig=CONFIG.customers;records:RecordItem[]=[];lookups:Partial<Record<Resource,RecordItem[]>>={};
 pageMode:'list'|'detail'|'new'='list';current?:RecordItem;editing=false;loading=true;saving=false;confirming=false;search='';filter='';error='';message='';
 serverErrors:Record<string,string>={};form=new FormGroup<Record<string,FormControl<any>>>({});
 tasks=new FormArray<FormGroup>([]);submitted=false;pretty=pretty;routeId?:string;
 ngOnInit(){this.sub=this.route.paramMap.subscribe(params=>{
  const resource=params.get('resource') as Resource;
  if(!RESOURCES.includes(resource)){void this.router.navigate(['/dashboard']);return;}
  this.resource=resource;this.config=CONFIG[resource];this.routeId=params.get('id')??undefined;this.search='';this.filter='';this.reload();
 });}
 ngOnDestroy(){this.sub?.unsubscribe();this.request?.unsubscribe();}
 reload(){
  this.request?.unsubscribe();this.loading=true;this.error='';this.current=undefined;this.editing=false;this.confirming=false;this.serverErrors={};
  this.pageMode=this.routeId==='new'?'new':this.routeId?'detail':'list';
  const needed=new Set<Resource>([this.resource,...this.config.fields.filter(f=>f.relation).map(f=>f.relation!)]);
  const requests=[...needed].map(resource=>this.api.getAll(resource));
  this.request=forkJoin(requests).subscribe({next:results=>{
   this.lookups={};[...needed].forEach((resource,i)=>this.lookups[resource]=results[i]);this.records=this.lookups[this.resource]??[];
   if(this.pageMode==='detail'){
    const id=Number(this.routeId);if(!Number.isInteger(id)||id<=0){this.loading=false;this.error='Invalid record ID.';return;}
    this.request=this.api.get(this.resource,id).subscribe({next:item=>{this.current=item;this.loading=false;},error:e=>{this.error=errorMessage(e);this.loading=false;}});
   }else{this.loading=false;if(this.pageMode==='new')this.startEdit();}
  },error:e=>{this.error=errorMessage(e);this.loading=false;}});
 }
 value(item:RecordItem,key:string):any{return (item as unknown as Record<string,unknown>)[key];}
 id(item:RecordItem):number{return Number(this.value(item,this.config.id));}
 numberValue(item:RecordItem,key:string):number{return Number(this.value(item,key));}
 fieldLabel(key:string){return this.config.fields.find(f=>f.key===key)?.label??(key==='labourEstimate'?'Labour estimate':key);}
 get statusField(){return this.config.fields.find(f=>f.key.toLowerCase().includes('status'));}
 relationLabel(resource:Resource,item:RecordItem){const config=CONFIG[resource];const code=this.value(item,config.code);const name=this.value(item,'fullName')??this.value(item,'model')??this.value(item,'complaint');return name?code+' · '+name:code;}
 display(item:RecordItem,key:string):string{
  const val=this.value(item,key),field=this.config.fields.find(f=>f.key===key);
  if(val===null||val===undefined||val==='')return '—';
  if(field?.relation){const related=this.lookups[field.relation]?.find(r=>this.value(r,CONFIG[field.relation!].id)===val);return related?this.relationLabel(field.relation,related):'#'+val;}
  if(field?.type==='select')return pretty(val);return String(val);
 }
 get filtered(){const query=this.search.trim().toLowerCase();return this.records.filter(item=>(!this.filter||this.value(item,this.statusField?.key??'')===this.filter)&&this.config.columns.some(key=>this.display(item,key).toLowerCase().includes(query)));}
 get terminal(){return this.resource==='job-cards'&&!!this.current&&['COMPLETED','DELIVERED'].includes(this.value(this.current,'jobStatus'));}
 canEdit(item:RecordItem){return !(this.resource==='job-cards'&&this.value(item,'jobStatus')==='DELIVERED')&&!(this.resource==='service-bookings'&&this.value(item,'bookingStatus')==='JOB_CREATED');}
 canDelete(item:RecordItem){return !(this.resource==='job-cards'&&this.value(item,'jobStatus')!=='OPEN')&&!(this.resource==='service-bookings'&&this.value(item,'bookingStatus')==='JOB_CREATED');}
 startEdit(){
  this.editing=true;this.submitted=false;this.serverErrors={};this.error='';this.message='';const fields:Record<string,FormControl<any>>={};
  for(const f of this.config.fields){
   const validators:ValidatorFn[]=[];
   if(f.required){validators.push(Validators.required);if(!f.type||f.type==='text'||f.type==='textarea')validators.push(Validators.pattern(/\S/));}
   if(f.maxLength)validators.push(Validators.maxLength(f.maxLength));if(f.min!==undefined)validators.push(Validators.min(f.min));if(f.max!==undefined)validators.push(Validators.max(f.max));
   if(f.pattern)validators.push(Validators.pattern(f.pattern));if(f.type==='email')validators.push(Validators.email);
   if(f.type==='number')validators.push(Validators.pattern(/^-?\d+$/));
   let initial:any=this.current?this.value(this.current,f.key):f.type==='date'?today():f.type==='select'?this.options(f)[0]??'':f.type==='relation'?null:f.type==='number'?null:'';
   if(!this.current&&f.key==='bookingId'){const prefill=Number(this.route.snapshot.queryParamMap.get('booking'));if(prefill>0)initial=prefill;}
   fields[f.key]=new FormControl({value:initial,disabled:(this.terminal&&f.key!=='jobStatus')||(this.resource==='job-cards'&&!!this.current&&f.key==='bookingId')},validators);
  }
  this.form=new FormGroup(fields);this.tasks=new FormArray<FormGroup>([]);
  if(this.resource==='job-cards'){const existing=this.current?this.jobTasks(this.current):[];if(existing.length)existing.forEach(t=>this.addTask(t));else this.addTask();}
 }
 options(field:Field):string[]{
  const options=field.options??[];if(field.key==='bookingStatus'){const old=this.current?this.value(this.current,field.key):null;return old==='CANCELLED'?['CANCELLED']:old?['BOOKED','CONFIRMED','CANCELLED']:['BOOKED','CONFIRMED'];}
  if(field.key==='jobStatus'){const old=this.current?this.value(this.current,field.key):null;const transitions:Record<string,string[]>={OPEN:['OPEN','IN_PROGRESS'],IN_PROGRESS:['IN_PROGRESS','ON_HOLD','COMPLETED'],ON_HOLD:['ON_HOLD','IN_PROGRESS'],COMPLETED:['COMPLETED','DELIVERED'],DELIVERED:['DELIVERED']};return old?transitions[old]:['OPEN'];}
  return options;
 }
 relationOptions(field:Field){
  if(!field.relation)return [];const resource=field.relation;const old=this.current?this.value(this.current,field.key):null;
  return (this.lookups[resource]??[]).filter(item=>{
   const id=this.value(item,CONFIG[resource].id);if(id===old)return true;
   if(resource==='technicians')return this.value(item,'availabilityStatus')==='AVAILABLE';
   if(resource==='service-bookings')return ['BOOKED','CONFIRMED'].includes(this.value(item,'bookingStatus'));
   return true;
  }).map(item=>({id:Number(this.value(item,CONFIG[resource].id)),label:this.relationLabel(resource,item)}));
 }
 jobTasks(item:RecordItem):ServiceTask[]{return (item as JobCard).tasks??[];}
 addTask(task?:ServiceTask){
  const group=new FormGroup({description:new FormControl(task?.description??'',[Validators.required,Validators.pattern(/\S/),Validators.maxLength(200)]),
   labourCharge:new FormControl(task?.labourCharge??0,[Validators.required,Validators.min(0),Validators.max(99999999.99),Validators.pattern(/^\d+(\.\d{1,2})?$/)]),
   completed:new FormControl(task?.completed??false)});
  if(this.terminal)group.disable();this.tasks.push(group);
 }
 get estimate(){return this.tasks.getRawValue().reduce((sum,t)=>sum+Math.round((Number(t.labourCharge)||0)*100),0)/100;}
 get dateError(){const v=this.form.getRawValue();if(v.preferredDate&&v.bookingDate&&v.preferredDate<v.bookingDate)return 'Preferred date cannot be before booking date.';if(v.promisedDate&&v.openedDate&&v.promisedDate<v.openedDate)return 'Promised date cannot be before opened date.';return '';}
 validationText(control:AbstractControl|null){if(!control||!(control.touched||this.submitted)||!control.errors)return '';const e=control.errors;if(e['required'])return 'This field is required.';if(e['min'])return 'Minimum: '+e['min'].min;if(e['max'])return 'Maximum: '+e['max'].max;if(e['maxlength'])return 'Maximum '+e['maxlength'].requiredLength+' characters.';if(e['email'])return 'Enter a valid email address.';return 'Enter a valid value.';}
 fieldError(key:string){return this.serverErrors[key]||this.validationText(this.form.get(key));}
 taskError(group:FormGroup,key:string){const i=this.tasks.controls.indexOf(group);return this.serverErrors['tasks['+i+'].'+key]||this.validationText(group.get(key));}
 cancelEdit(){this.error='';if(this.current){this.editing=false;}else void this.router.navigate(['/',this.resource]);}
 save(){
  this.submitted=true;this.serverErrors={};this.error='';this.form.markAllAsTouched();this.tasks.markAllAsTouched();
  if(this.form.invalid||this.tasks.invalid||this.dateError){this.error='Please correct the form fields.';return;}
  const data=this.form.getRawValue();
  for(const f of this.config.fields){if(typeof data[f.key]==='string'&&f.type!=='date'){data[f.key]=data[f.key].trim();if(!data[f.key]&&!f.required)data[f.key]=null;}}
  if(this.resource==='job-cards'){data['tasks']=this.tasks.getRawValue();data['labourEstimate']=this.estimate;}
  this.saving=true;const item=data as RecordItem;const existing=this.current?this.id(this.current):null;
  (existing?this.api.update(this.resource,existing,item):this.api.create(this.resource,item)).subscribe({
   next:saved=>{this.saving=false;this.message='Record saved successfully.';this.editing=false;this.current=saved;
    if(existing){this.reload();}else void this.router.navigate(['/',this.resource,this.id(saved)]);
   },error:e=>{this.saving=false;this.error=errorMessage(e);this.serverErrors=e.error?.errors??{};}
  });
 }
 remove(){if(!this.current)return;const id=this.id(this.current);this.confirming=false;this.api.delete(this.resource,id).subscribe({next:()=>{this.message='Record deleted.';void this.router.navigate(['/',this.resource]);},error:e=>{this.error=errorMessage(e);}});}
}
