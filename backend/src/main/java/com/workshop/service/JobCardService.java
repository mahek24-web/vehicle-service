package com.workshop.service;
import com.workshop.entity.*;
import com.workshop.repository.*;
import com.workshop.error.ApiException;
import org.springframework.stereotype.Service;
import java.util.*;
import java.time.LocalDate;
import java.math.BigDecimal;
@Service
public class JobCardService extends CrudService<JobCard> {
 private final JobCardRepository jobs;
private final ServiceBookingRepository bookings;
private final TechnicianRepository technicians;
 public JobCardService(JobCardRepository jobs, ServiceBookingRepository bookings, TechnicianRepository technicians) { super(jobs); this.jobs=jobs; this.bookings=bookings; this.technicians=technicians; }
 @Override protected void assignId(JobCard e, Long id) { e.jobCardId=id; }
 @Override protected void validate(JobCard e, JobCard old, long id) {

 e.jobCardNumber=e.jobCardNumber.trim().toUpperCase(Locale.ROOT);
 if(jobs.existsByJobCardNumberIgnoreCaseAndJobCardIdNot(e.jobCardNumber,id)) throw ApiException.conflict("Job card number already exists.");
 ServiceBooking booking=bookings.findById(e.bookingId).orElseThrow(()->ApiException.bad("Select an existing booking."));
 if(old==null && (booking.bookingStatus==ServiceBooking.BookingStatus.CANCELLED || booking.bookingStatus==ServiceBooking.BookingStatus.JOB_CREATED || jobs.existsByBookingId(e.bookingId))) throw ApiException.conflict("Booking is cancelled or already has a job card.");
 if(old!=null && !Objects.equals(old.bookingId,e.bookingId)) throw ApiException.bad("A job card cannot be moved to another booking.");
 if(e.openedDate.isBefore(booking.bookingDate)) throw ApiException.bad("Opened date cannot be before booking date.");
 if(e.promisedDate.isBefore(e.openedDate)) throw ApiException.bad("Promised date cannot be before opened date.");
 if(e.technicianId!=null) {
   Technician tech=technicians.findById(e.technicianId).orElseThrow(()->ApiException.bad("Select an existing technician."));
   if((old==null || !Objects.equals(old.technicianId,e.technicianId)) && tech.availabilityStatus!=Technician.AvailabilityStatus.AVAILABLE) throw ApiException.conflict("Only available technicians can be newly allocated.");
 }
 if(e.jobStatus!=JobCard.JobStatus.OPEN && e.technicianId==null) throw ApiException.bad("Allocate a technician before starting work.");
 BigDecimal total=BigDecimal.ZERO;
 for(ServiceTask task:e.tasks) { if(task==null) throw ApiException.bad("Service tasks cannot be null."); total=total.add(task.labourCharge()); }
 if(total.compareTo(new BigDecimal("9999999999.99"))>0) throw ApiException.bad("Total estimate exceeds the allowed amount.");
 if(e.labourEstimate!=null && e.labourEstimate.compareTo(total)!=0) throw ApiException.bad("Labour estimate must equal the sum of task charges.");
 e.labourEstimate=total.setScale(2);
 JobCard.JobStatus next=e.jobStatus;
 if(old==null && next!=JobCard.JobStatus.OPEN) throw ApiException.bad("New job cards must start as OPEN.");
 if(old!=null && !allowed(old.jobStatus,next)) throw ApiException.conflict("Invalid job status transition: "+old.jobStatus+" to "+next);
 if(next==JobCard.JobStatus.COMPLETED || next==JobCard.JobStatus.DELIVERED) {
   if(e.tasks.stream().anyMatch(task->!task.completed())) throw ApiException.bad("Mark every service task complete.");
   if(e.completionNotes==null || e.completionNotes.isBlank()) throw ApiException.bad("Enter completion notes.");
 }
 if(old!=null && (old.jobStatus==JobCard.JobStatus.COMPLETED || old.jobStatus==JobCard.JobStatus.DELIVERED)) {
   if(!Objects.equals(old.jobCardNumber,e.jobCardNumber) || !Objects.equals(old.technicianId,e.technicianId)
     || !Objects.equals(old.openedDate,e.openedDate) || !Objects.equals(old.promisedDate,e.promisedDate)
     || !Objects.equals(old.completionNotes,e.completionNotes) || !sameTasks(old.tasks,e.tasks))
     throw ApiException.conflict("Completed or delivered job details are locked.");
 }

 }
 @Override protected void beforeDelete(JobCard e) {

 if(e.jobStatus==JobCard.JobStatus.COMPLETED || e.jobStatus==JobCard.JobStatus.DELIVERED) throw ApiException.conflict("Completed or delivered job cards cannot be deleted.");
 if(e.jobStatus!=JobCard.JobStatus.OPEN) throw ApiException.conflict("Only open job cards can be deleted.");
 ServiceBooking booking=bookings.findById(e.bookingId).orElseThrow();
 booking.bookingStatus=ServiceBooking.BookingStatus.CONFIRMED; bookings.save(booking);

 }

@Override protected void afterSave(JobCard saved, JobCard existing) {
 if(existing==null) {
  ServiceBooking booking=bookings.findById(saved.bookingId).orElseThrow();
  booking.bookingStatus=ServiceBooking.BookingStatus.JOB_CREATED; bookings.save(booking);
 }
}
private boolean sameTasks(List<ServiceTask> a,List<ServiceTask> b) {
 if(a.size()!=b.size()) return false;
 for(int i=0;i<a.size();i++) {
  ServiceTask x=a.get(i),y=b.get(i);
  if(!Objects.equals(x.description(),y.description()) || x.labourCharge().compareTo(y.labourCharge())!=0 || !Objects.equals(x.completed(),y.completed())) return false;
 }
 return true;
}
private boolean allowed(JobCard.JobStatus old,JobCard.JobStatus next) {
 if(old==next) return true;
 return switch(old) {
  case OPEN -> next==JobCard.JobStatus.IN_PROGRESS;
  case IN_PROGRESS -> next==JobCard.JobStatus.ON_HOLD || next==JobCard.JobStatus.COMPLETED;
  case ON_HOLD -> next==JobCard.JobStatus.IN_PROGRESS;
  case COMPLETED -> next==JobCard.JobStatus.DELIVERED;
  case DELIVERED -> false;
 };
}

}
