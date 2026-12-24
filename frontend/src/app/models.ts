export type Fuel = 'PETROL'|'DIESEL'|'ELECTRIC'|'HYBRID'|'CNG'|'OTHER';
export type BookingStatus = 'BOOKED'|'CONFIRMED'|'CANCELLED'|'JOB_CREATED';
export type Availability = 'AVAILABLE'|'BUSY'|'INACTIVE';
export type JobStatus = 'OPEN'|'IN_PROGRESS'|'ON_HOLD'|'COMPLETED'|'DELIVERED';
export interface Customer { customerId?: number; customerCode:string; fullName:string; phone:string; email:string|null; address:string|null }
export interface Vehicle { vehicleId?:number; registrationNumber:string; make:string; model:string; year:number; fuelType:Fuel; customerId:number; odometerReading:number }
export interface ServiceBooking { bookingId?:number; bookingNumber:string; vehicleId:number; bookingDate:string; preferredDate:string; complaint:string; bookingStatus:BookingStatus }
export interface Technician { technicianId?:number; technicianCode:string; fullName:string; skillArea:string; phone:string; availabilityStatus:Availability }
export interface ServiceTask { description:string; labourCharge:number; completed:boolean }
export interface JobCard { jobCardId?:number; jobCardNumber:string; bookingId:number; technicianId:number|null; openedDate:string; promisedDate:string; labourEstimate:number; jobStatus:JobStatus; completionNotes:string|null; tasks:ServiceTask[] }
export interface EntityMap { customers:Customer; vehicles:Vehicle; 'service-bookings':ServiceBooking; technicians:Technician; 'job-cards':JobCard }
export type Resource = keyof EntityMap;
export type RecordItem = EntityMap[Resource];
export interface Dashboard { customers:number; vehicles:number; bookings:number; technicians:number; statusCounts:Record<JobStatus,number>; delayed:JobCard[]; dueSoon:JobCard[]; upcomingBookings:ServiceBooking[]; totalEstimate:number }
export const RESOURCES:Resource[]=['customers','vehicles','service-bookings','technicians','job-cards'];
export function pretty(value:unknown):string { return String(value??'—').toLowerCase().replace(/_/g,' ').replace(/\b\w/g,s=>s.toUpperCase()); }
export function today():string { const now=new Date(); return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-'); }
