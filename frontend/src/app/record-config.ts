import {Resource} from './models';
export interface Field { key:string; label:string; type?:'text'|'number'|'date'|'email'|'textarea'|'select'|'relation'; required?:boolean; maxLength?:number; min?:number; max?:number; options?:string[]; relation?:Resource; pattern?:string }
export interface PageConfig { title:string; singular:string; id:string; code:string; description:string; columns:string[]; fields:Field[] }
export const CONFIG:Record<Resource,PageConfig>={
 customers:{title:'Customers',singular:'customer',id:'customerId',code:'customerCode',description:'Register owners and maintain their contact details.',columns:['customerCode','fullName','phone','email'],fields:[
  {key:'customerCode',label:'Customer code',required:true,maxLength:30},{key:'fullName',label:'Full name',required:true,maxLength:100},
  {key:'phone',label:'Phone',required:true,pattern:'^[+0-9][0-9 ()-]{6,19}$',maxLength:20},{key:'email',label:'Email',type:'email',maxLength:120},{key:'address',label:'Address',type:'textarea',maxLength:250}]},
 vehicles:{title:'Vehicles',singular:'vehicle',id:'vehicleId',code:'registrationNumber',description:'Connect every vehicle to its registered owner.',columns:['registrationNumber','make','model','customerId','odometerReading'],fields:[
  {key:'registrationNumber',label:'Registration number',required:true,maxLength:20,pattern:'^[A-Za-z0-9 -]{4,20}$'},
  {key:'make',label:'Make',required:true,maxLength:50},{key:'model',label:'Model',required:true,maxLength:50},
  {key:'year',label:'Manufacture year',type:'number',required:true,min:1900,max:new Date().getFullYear()+1},
  {key:'fuelType',label:'Fuel type',type:'select',required:true,options:['PETROL','DIESEL','ELECTRIC','HYBRID','CNG','OTHER']},
  {key:'customerId',label:'Owner',type:'relation',required:true,relation:'customers'},
  {key:'odometerReading',label:'Odometer (km)',type:'number',required:true,min:0,max:9999999}]},
 'service-bookings':{title:'Service bookings',singular:'booking',id:'bookingId',code:'bookingNumber',description:'Schedule appointments and capture service concerns.',columns:['bookingNumber','vehicleId','preferredDate','complaint','bookingStatus'],fields:[
  {key:'bookingNumber',label:'Booking number',required:true,maxLength:30},{key:'vehicleId',label:'Vehicle',type:'relation',required:true,relation:'vehicles'},
  {key:'bookingDate',label:'Booking date',type:'date',required:true},{key:'preferredDate',label:'Preferred date',type:'date',required:true},
  {key:'complaint',label:'Customer complaint',type:'textarea',required:true,maxLength:1000},{key:'bookingStatus',label:'Booking status',type:'select',required:true,options:['BOOKED','CONFIRMED','CANCELLED','JOB_CREATED']}]},
 technicians:{title:'Technicians',singular:'technician',id:'technicianId',code:'technicianCode',description:'Manage technician skills and availability.',columns:['technicianCode','fullName','skillArea','phone','availabilityStatus'],fields:[
  {key:'technicianCode',label:'Technician code',required:true,maxLength:30},{key:'fullName',label:'Full name',required:true,maxLength:100},
  {key:'skillArea',label:'Skill area',required:true,maxLength:100},{key:'phone',label:'Phone',required:true,maxLength:20,pattern:'^[+0-9][0-9 ()-]{6,19}$'},
  {key:'availabilityStatus',label:'Availability',type:'select',required:true,options:['AVAILABLE','BUSY','INACTIVE']}]},
 'job-cards':{title:'Job cards',singular:'job card',id:'jobCardId',code:'jobCardNumber',description:'Allocate work, track service tasks and monitor delivery dates.',columns:['jobCardNumber','bookingId','technicianId','promisedDate','labourEstimate','jobStatus'],fields:[
  {key:'jobCardNumber',label:'Job card number',required:true,maxLength:30},{key:'bookingId',label:'Service booking',type:'relation',required:true,relation:'service-bookings'},
  {key:'technicianId',label:'Assigned technician',type:'relation',relation:'technicians'},
  {key:'openedDate',label:'Opened date',type:'date',required:true},{key:'promisedDate',label:'Promised date',type:'date',required:true},
  {key:'jobStatus',label:'Job status',type:'select',required:true,options:['OPEN','IN_PROGRESS','ON_HOLD','COMPLETED','DELIVERED']},
  {key:'completionNotes',label:'Completion notes',type:'textarea',maxLength:2000}]}
};
