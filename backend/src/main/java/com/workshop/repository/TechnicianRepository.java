package com.workshop.repository;
import com.workshop.entity.Technician;
import org.springframework.data.jpa.repository.JpaRepository;
public interface TechnicianRepository extends JpaRepository<Technician, Long> {
 boolean existsByTechnicianCodeIgnoreCaseAndTechnicianIdNot(String code, Long id);
}
