package com.workshop.entity;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.List;
@Entity @Table(name="technicians")
public class Technician {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long technicianId;

@NotBlank @Size(max=30) @Column(nullable=false,unique=true,length=30) public String technicianCode;
@NotBlank @Size(max=100) @Column(nullable=false,length=100) public String fullName;
@NotBlank @Size(max=100) @Column(nullable=false,length=100) public String skillArea;
@NotBlank @Pattern(regexp="^[+0-9][0-9 ()-]{6,19}$") @Column(nullable=false,length=20) public String phone;
@NotNull @Enumerated(EnumType.STRING) @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.VARCHAR) @Column(nullable=false,length=20) public AvailabilityStatus availabilityStatus;
public enum AvailabilityStatus { AVAILABLE, BUSY, INACTIVE }

}
