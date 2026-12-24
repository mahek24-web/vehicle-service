package com.workshop.controller;
import com.workshop.entity.JobCard;
import com.workshop.service.JobCardService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;
@RestController @RequestMapping("/api/job-cards")
public class JobCardController {
   private final JobCardService service;
   public JobCardController(JobCardService service) { this.service=service; }
   @GetMapping public List<JobCard> list() { return service.list(); }
   @GetMapping("/{id}") public JobCard get(@PathVariable long id) { return service.get(id); }
   @PostMapping public ResponseEntity<JobCard> create(@Valid @RequestBody JobCard input) {
       JobCard saved=service.create(input);
       return ResponseEntity.created(URI.create("/api/job-cards/"+saved.jobCardId)).body(saved);
   }
   @PutMapping("/{id}") public JobCard update(@PathVariable long id,@Valid @RequestBody JobCard input) { return service.update(id,input); }
   @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable long id) { service.delete(id); }
}
