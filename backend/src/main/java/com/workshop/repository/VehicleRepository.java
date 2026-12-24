package com.workshop.repository;
import com.workshop.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
 boolean existsByRegistrationNumberIgnoreCaseAndVehicleIdNot(String registration, Long id);
boolean existsByCustomerId(Long id);
}
