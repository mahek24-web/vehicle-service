package com.workshop.controller;
import com.workshop.entity.*;
import com.workshop.repository.*;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.*;
@RestController @RequestMapping("/api/dashboard")
public class DashboardController {
 private final CustomerRepository customers; private final VehicleRepository vehicles;
 private final ServiceBookingRepository bookings; private final JobCardRepository jobs; private final TechnicianRepository technicians;
 public DashboardController(CustomerRepository customers,VehicleRepository vehicles,ServiceBookingRepository bookings,JobCardRepository jobs,TechnicianRepository technicians) {
  this.customers=customers; this.vehicles=vehicles; this.bookings=bookings; this.jobs=jobs; this.technicians=technicians;
 }
 private boolean active(JobCard j) { return j.jobStatus!=JobCard.JobStatus.COMPLETED && j.jobStatus!=JobCard.JobStatus.DELIVERED; }
 @GetMapping public Map<String,Object> dashboard() {
  List<JobCard> all=jobs.findAll(); LocalDate today=LocalDate.now();
  Map<String,Long> statusCounts=new LinkedHashMap<>();
  for(JobCard.JobStatus status:JobCard.JobStatus.values()) statusCounts.put(status.name(),all.stream().filter(j->j.jobStatus==status).count());
  return Map.of("customers",customers.count(),"vehicles",vehicles.count(),"bookings",bookings.count(),"technicians",technicians.count(),
    "statusCounts",statusCounts,"delayed",all.stream().filter(j->active(j)&&j.promisedDate.isBefore(today)).sorted(Comparator.comparing(j->j.promisedDate)).toList(),
    "dueSoon",all.stream().filter(j->active(j)&&!j.promisedDate.isBefore(today)&&!j.promisedDate.isAfter(today.plusDays(3))).sorted(Comparator.comparing(j->j.promisedDate)).toList(),
    "upcomingBookings",bookings.findAll().stream().filter(b->(b.bookingStatus==ServiceBooking.BookingStatus.BOOKED||b.bookingStatus==ServiceBooking.BookingStatus.CONFIRMED)&&!b.preferredDate.isBefore(today)).sorted(Comparator.comparing(b->b.preferredDate)).limit(10).toList(),
    "totalEstimate",all.stream().map(j->j.labourEstimate).reduce(BigDecimal.ZERO,BigDecimal::add));
 }
 @GetMapping("/completed-jobs") public List<JobCard> completed() {
  return jobs.findAll().stream().filter(j->!active(j)).sorted(Comparator.comparing((JobCard j)->j.openedDate).reversed()).toList();
 }
}
