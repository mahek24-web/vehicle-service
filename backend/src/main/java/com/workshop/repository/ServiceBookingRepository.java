package com.workshop.repository;
import com.workshop.entity.ServiceBooking;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ServiceBookingRepository extends JpaRepository<ServiceBooking, Long> {
 boolean existsByBookingNumberIgnoreCaseAndBookingIdNot(String number, Long id);
boolean existsByVehicleId(Long id);
}
