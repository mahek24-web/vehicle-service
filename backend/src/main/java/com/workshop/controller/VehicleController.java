package com.workshop.controller;
import com.workshop.entity.Vehicle;
import com.workshop.service.VehicleService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;
@RestController @RequestMapping("/api/vehicles")
public class VehicleController {
   private final VehicleService service;
   public VehicleController(VehicleService service) { this.service=service; }
   @GetMapping public List<Vehicle> list() { return service.list(); }
   @GetMapping("/{id}") public Vehicle get(@PathVariable long id) { return service.get(id); }
   @PostMapping public ResponseEntity<Vehicle> create(@Valid @RequestBody Vehicle input) {
       Vehicle saved=service.create(input);
       return ResponseEntity.created(URI.create("/api/vehicles/"+saved.vehicleId)).body(saved);
   }
   @PutMapping("/{id}") public Vehicle update(@PathVariable long id,@Valid @RequestBody Vehicle input) { return service.update(id,input); }
   @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable long id) { service.delete(id); }
}
