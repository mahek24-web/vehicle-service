import {bootstrapApplication} from '@angular/platform-browser';
import {Component} from '@angular/core';
import {provideHttpClient} from '@angular/common/http';
import {provideRouter,RouterOutlet,Routes} from '@angular/router';
import {NavComponent} from './app/shared';
import {DashboardComponent,ReportComponent} from './app/dashboard';
import {RecordsComponent} from './app/records';
const routes:Routes=[
 {path:'',redirectTo:'dashboard',pathMatch:'full'},
 {path:'dashboard',component:DashboardComponent},
 {path:'reports',component:ReportComponent},
 {path:':resource/:id',component:RecordsComponent},
 {path:':resource',component:RecordsComponent},
 {path:'**',redirectTo:'dashboard'}
];
@Component({selector:'app-root',standalone:true,imports:[NavComponent,RouterOutlet],template:`
<div class="app-shell"><app-nav/><main><div class="topbar"><span>Vehicle service centre</span><span class="workspace-label"><span class="dot"></span> Workshop workspace</span></div><div class="content"><router-outlet/></div></main></div>`})
class AppComponent {}
bootstrapApplication(AppComponent,{providers:[provideHttpClient(),provideRouter(routes)]}).catch(console.error);
