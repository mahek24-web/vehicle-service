package com.workshop.controller;
import com.workshop.entity.ServiceBooking;
import com.workshop.service.ServiceBookingService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;
@RestController @RequestMapping("/api/service-bookings")
public class ServiceBookingController {
   private final ServiceBookingService service;
   public ServiceBookingController(ServiceBookingService service) { this.service=service; }
   @GetMapping public List<ServiceBooking> list() { return service.list(); }
   @GetMapping("/{id}") public ServiceBooking get(@PathVariable long id) { return service.get(id); }
   @PostMapping public ResponseEntity<ServiceBooking> create(@Valid @RequestBody ServiceBooking input) {
       ServiceBooking saved=service.create(input);
       return ResponseEntity.created(URI.create("/api/service-bookings/"+saved.bookingId)).body(saved);
   }
   @PutMapping("/{id}") public ServiceBooking update(@PathVariable long id,@Valid @RequestBody ServiceBooking input) { return service.update(id,input); }
   @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable long id) { service.delete(id); }
}
