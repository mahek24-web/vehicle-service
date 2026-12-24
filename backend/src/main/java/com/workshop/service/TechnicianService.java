package com.workshop.service;
import com.workshop.entity.*;
import com.workshop.repository.*;
import com.workshop.error.ApiException;
import org.springframework.stereotype.Service;
import java.util.*;
import java.time.LocalDate;
import java.math.BigDecimal;
@Service
public class TechnicianService extends CrudService<Technician> {
 private final TechnicianRepository technicians;
private final JobCardRepository jobs;
 public TechnicianService(TechnicianRepository technicians, JobCardRepository jobs) { super(technicians); this.technicians=technicians; this.jobs=jobs; }
 @Override protected void assignId(Technician e, Long id) { e.technicianId=id; }
 @Override protected void validate(Technician e, Technician old, long id) {

 e.technicianCode=e.technicianCode.trim().toUpperCase(Locale.ROOT);
 if(technicians.existsByTechnicianCodeIgnoreCaseAndTechnicianIdNot(e.technicianCode,id)) throw ApiException.conflict("Technician code already exists.");

 }
 @Override protected void beforeDelete(Technician e) {

 if(jobs.existsByTechnicianId(e.technicianId)) throw ApiException.conflict("Technician has assigned job cards; mark inactive instead.");

 }

}
