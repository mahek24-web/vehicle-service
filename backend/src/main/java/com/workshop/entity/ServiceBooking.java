package com.workshop.entity;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.List;
@Entity @Table(name="service_bookings")
public class ServiceBooking {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long bookingId;

@NotBlank @Size(max=30) @Column(nullable=false,unique=true,length=30) public String bookingNumber;
@NotNull @Positive @Column(name="vehicle_id",nullable=false) public Long vehicleId;
@JsonIgnore @ManyToOne(fetch=FetchType.EAGER,optional=false) @JoinColumn(name="vehicle_id",insertable=false,updatable=false) private Vehicle vehicle;
@NotNull @Column(nullable=false) public LocalDate bookingDate;
@NotNull @Column(nullable=false) public LocalDate preferredDate;
@NotBlank @Size(max=1000) @Column(nullable=false,length=1000) public String complaint;
@NotNull @Enumerated(EnumType.STRING) @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.VARCHAR) @Column(nullable=false,length=20) public BookingStatus bookingStatus;
public enum BookingStatus { BOOKED, CONFIRMED, CANCELLED, JOB_CREATED }

}
