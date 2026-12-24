package com.workshop.service;
import com.workshop.entity.*;
import com.workshop.repository.*;
import com.workshop.error.ApiException;
import org.springframework.stereotype.Service;
import java.util.*;
import java.time.LocalDate;
import java.math.BigDecimal;
@Service
public class VehicleService extends CrudService<Vehicle> {
 private final VehicleRepository vehicles;
private final CustomerRepository customers;
private final ServiceBookingRepository bookings;
 public VehicleService(VehicleRepository vehicles, CustomerRepository customers, ServiceBookingRepository bookings) { super(vehicles); this.vehicles=vehicles; this.customers=customers; this.bookings=bookings; }
 @Override protected void assignId(Vehicle e, Long id) { e.vehicleId=id; }
 @Override protected void validate(Vehicle e, Vehicle old, long id) {

 e.registrationNumber=e.registrationNumber.replaceAll("[ -]","").toUpperCase(Locale.ROOT);
 if(e.registrationNumber.length()<4) throw ApiException.bad("Enter a valid registration number.");
 if(vehicles.existsByRegistrationNumberIgnoreCaseAndVehicleIdNot(e.registrationNumber,id)) throw ApiException.conflict("Vehicle registration already exists.");
 if(!customers.existsById(e.customerId)) throw ApiException.bad("Select an existing customer.");
 if(e.year>LocalDate.now().getYear()+1) throw ApiException.bad("Vehicle year cannot be more than one year in the future.");

 }
 @Override protected void beforeDelete(Vehicle e) {

 if(bookings.existsByVehicleId(e.vehicleId)) throw ApiException.conflict("Vehicle has service bookings.");

 }

}
