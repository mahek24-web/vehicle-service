package com.workshop.entity;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.List;
@Entity @Table(name="job_cards")
public class JobCard {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long jobCardId;

@NotBlank @Size(max=30) @Column(nullable=false,unique=true,length=30) public String jobCardNumber;
@NotNull @Positive @Column(name="booking_id",nullable=false,unique=true) public Long bookingId;
@JsonIgnore @OneToOne(fetch=FetchType.EAGER,optional=false) @JoinColumn(name="booking_id",insertable=false,updatable=false) private ServiceBooking booking;
@Positive @Column(name="technician_id") public Long technicianId;
@JsonIgnore @ManyToOne(fetch=FetchType.EAGER) @JoinColumn(name="technician_id",insertable=false,updatable=false) private Technician technician;
@NotNull @Column(nullable=false) public LocalDate openedDate;
@NotNull @Column(nullable=false) public LocalDate promisedDate;
@DecimalMin("0.00") @Digits(integer=10,fraction=2) @Column(nullable=false,precision=12,scale=2) public BigDecimal labourEstimate;
@NotNull @Enumerated(EnumType.STRING) @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.VARCHAR) @Column(nullable=false,length=20) public JobStatus jobStatus;
@Size(max=2000) @Column(length=2000) public String completionNotes;
@NotNull @Size(min=1,max=30) @Valid @Convert(converter=TaskListConverter.class) @Column(name="task_details",nullable=false,columnDefinition="TEXT") public List<ServiceTask> tasks;
public enum JobStatus { OPEN, IN_PROGRESS, ON_HOLD, COMPLETED, DELIVERED }

}
