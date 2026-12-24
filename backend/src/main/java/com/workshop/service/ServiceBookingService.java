package com.workshop.service;
import com.workshop.entity.*;
import com.workshop.repository.*;
import com.workshop.error.ApiException;
import org.springframework.stereotype.Service;
import java.util.*;
import java.time.LocalDate;
import java.math.BigDecimal;
@Service
public class ServiceBookingService extends CrudService<ServiceBooking> {
 private final ServiceBookingRepository bookings;
private final VehicleRepository vehicles;
private final JobCardRepository jobs;
 public ServiceBookingService(ServiceBookingRepository bookings, VehicleRepository vehicles, JobCardRepository jobs) { super(bookings); this.bookings=bookings; this.vehicles=vehicles; this.jobs=jobs; }
 @Override protected void assignId(ServiceBooking e, Long id) { e.bookingId=id; }
 @Override protected void validate(ServiceBooking e, ServiceBooking old, long id) {

 e.bookingNumber=e.bookingNumber.trim().toUpperCase(Locale.ROOT);
 if(bookings.existsByBookingNumberIgnoreCaseAndBookingIdNot(e.bookingNumber,id)) throw ApiException.conflict("Booking number already exists.");
 if(!vehicles.existsById(e.vehicleId)) throw ApiException.bad("Select an existing vehicle.");
 if(e.preferredDate.isBefore(e.bookingDate)) throw ApiException.bad("Preferred date cannot be before booking date.");
 if(old!=null && jobs.existsByBookingId(id)) throw ApiException.conflict("Booking already has a job card and cannot be edited.");
 if(e.bookingStatus==ServiceBooking.BookingStatus.JOB_CREATED) throw ApiException.bad("JOB_CREATED is set automatically when a job card is created.");
 if(old==null && e.bookingStatus==ServiceBooking.BookingStatus.CANCELLED) throw ApiException.bad("New bookings must be booked or confirmed.");
 if(old!=null && old.bookingStatus==ServiceBooking.BookingStatus.CANCELLED && e.bookingStatus!=old.bookingStatus) throw ApiException.conflict("A cancelled booking cannot be reopened.");

 }
 @Override protected void beforeDelete(ServiceBooking e) {

 if(jobs.existsByBookingId(e.bookingId)) throw ApiException.conflict("Booking has a job card.");

 }

}
