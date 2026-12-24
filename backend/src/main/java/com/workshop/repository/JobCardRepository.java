package com.workshop.repository;
import com.workshop.entity.JobCard;
import org.springframework.data.jpa.repository.JpaRepository;
public interface JobCardRepository extends JpaRepository<JobCard, Long> {
 boolean existsByJobCardNumberIgnoreCaseAndJobCardIdNot(String number, Long id);
boolean existsByBookingId(Long id);
boolean existsByTechnicianId(Long id);
}
