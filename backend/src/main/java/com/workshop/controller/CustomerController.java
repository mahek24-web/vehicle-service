package com.workshop.controller;
import com.workshop.entity.Customer;
import com.workshop.service.CustomerService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;
@RestController @RequestMapping("/api/customers")
public class CustomerController {
   private final CustomerService service;
   public CustomerController(CustomerService service) { this.service=service; }
   @GetMapping public List<Customer> list() { return service.list(); }
   @GetMapping("/{id}") public Customer get(@PathVariable long id) { return service.get(id); }
   @PostMapping public ResponseEntity<Customer> create(@Valid @RequestBody Customer input) {
       Customer saved=service.create(input);
       return ResponseEntity.created(URI.create("/api/customers/"+saved.customerId)).body(saved);
   }
   @PutMapping("/{id}") public Customer update(@PathVariable long id,@Valid @RequestBody Customer input) { return service.update(id,input); }
   @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable long id) { service.delete(id); }
}
