package com.workshop.controller;
import com.workshop.entity.Technician;
import com.workshop.service.TechnicianService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;
@RestController @RequestMapping("/api/technicians")
public class TechnicianController {
   private final TechnicianService service;
   public TechnicianController(TechnicianService service) { this.service=service; }
   @GetMapping public List<Technician> list() { return service.list(); }
   @GetMapping("/{id}") public Technician get(@PathVariable long id) { return service.get(id); }
   @PostMapping public ResponseEntity<Technician> create(@Valid @RequestBody Technician input) {
       Technician saved=service.create(input);
       return ResponseEntity.created(URI.create("/api/technicians/"+saved.technicianId)).body(saved);
   }
   @PutMapping("/{id}") public Technician update(@PathVariable long id,@Valid @RequestBody Technician input) { return service.update(id,input); }
   @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable long id) { service.delete(id); }
}
