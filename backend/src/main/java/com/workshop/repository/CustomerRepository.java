package com.workshop.repository;
import com.workshop.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
public interface CustomerRepository extends JpaRepository<Customer, Long> {
 boolean existsByCustomerCodeIgnoreCaseAndCustomerIdNot(String code, Long id);
}
