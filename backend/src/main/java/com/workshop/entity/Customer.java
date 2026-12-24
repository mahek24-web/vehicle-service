package com.workshop.entity;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.List;
@Entity @Table(name="customers")
public class Customer {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long customerId;

@NotBlank @Size(max=30) @Column(nullable=false, unique=true, length=30) public String customerCode;
@NotBlank @Size(max=100) @Column(nullable=false, length=100) public String fullName;
@NotBlank @Pattern(regexp="^[+0-9][0-9 ()-]{6,19}$") @Column(nullable=false,length=20) public String phone;
@Email @Size(max=120) @Column(length=120) public String email;
@Size(max=250) @Column(length=250) public String address;

}
