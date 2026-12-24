package com.workshop.service;
import com.workshop.entity.*;
import com.workshop.repository.*;
import com.workshop.error.ApiException;
import org.springframework.stereotype.Service;
import java.util.*;
import java.time.LocalDate;
import java.math.BigDecimal;
@Service
public class CustomerService extends CrudService<Customer> {
 private final CustomerRepository customers;
private final VehicleRepository vehicles;
 public CustomerService(CustomerRepository customers, VehicleRepository vehicles) { super(customers); this.customers=customers; this.vehicles=vehicles; }
 @Override protected void assignId(Customer e, Long id) { e.customerId=id; }
 @Override protected void validate(Customer e, Customer old, long id) {

 e.customerCode=e.customerCode.trim().toUpperCase(Locale.ROOT);
 if(customers.existsByCustomerCodeIgnoreCaseAndCustomerIdNot(e.customerCode,id)) throw ApiException.conflict("Customer code already exists.");

 }
 @Override protected void beforeDelete(Customer e) {

 if(vehicles.existsByCustomerId(e.customerId)) throw ApiException.conflict("Remove the customer's vehicles first.");

 }

}
