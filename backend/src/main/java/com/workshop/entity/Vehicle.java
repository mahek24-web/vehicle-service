package com.workshop.entity;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.List;
@Entity @Table(name="vehicles")
public class Vehicle {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long vehicleId;

@NotBlank @Pattern(regexp="^[A-Za-z0-9 -]{4,20}$") @Column(nullable=false, unique=true,length=20) public String registrationNumber;
@NotBlank @Size(max=50) @Column(nullable=false,length=50) public String make;
@NotBlank @Size(max=50) @Column(nullable=false,length=50) public String model;
@NotNull @Min(1900) @Max(2100) @Column(nullable=false) public Integer year;
@NotNull @Enumerated(EnumType.STRING) @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.VARCHAR) @Column(nullable=false,length=20) public FuelType fuelType;
@NotNull @Positive @Column(name="customer_id",nullable=false) public Long customerId;
@JsonIgnore @ManyToOne(fetch=FetchType.EAGER, optional=false) @JoinColumn(name="customer_id",insertable=false,updatable=false) private Customer customer;
@NotNull @Min(0) @Max(9999999) @Column(nullable=false) public Integer odometerReading;
public enum FuelType { PETROL, DIESEL, ELECTRIC, HYBRID, CNG, OTHER }

}
