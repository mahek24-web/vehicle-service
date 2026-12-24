package com.workshop;
import com.workshop.entity.*;
import com.workshop.repository.*;
import com.workshop.service.*;
import com.workshop.error.ApiException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class BusinessRulesTest {
    JobCardRepository jobs;
    ServiceBookingRepository bookings;
    TechnicianRepository technicians;
    JobCardService service;
    ServiceBooking booking;
    @BeforeEach void setUp() {
        jobs=mock(JobCardRepository.class);
        bookings=mock(ServiceBookingRepository.class);
        technicians=mock(TechnicianRepository.class);
        service=new JobCardService(jobs,bookings,technicians);
        booking=new ServiceBooking();
        booking.bookingId=1L;
        booking.bookingDate=LocalDate.now();
        booking.bookingStatus=ServiceBooking.BookingStatus.CONFIRMED;
        when(bookings.findById(1L)).thenReturn(Optional.of(booking));
        Technician tech=new Technician();
        tech.technicianId=2L;
        tech.availabilityStatus=Technician.AvailabilityStatus.AVAILABLE;
        when(technicians.findById(2L)).thenReturn(Optional.of(tech));
        when(jobs.saveAndFlush(any(JobCard.class))).thenAnswer(invocation->invocation.getArgument(0));
    }
    JobCard card(JobCard.JobStatus status) {
        JobCard card=new JobCard();
        card.jobCardNumber="J-001";
        card.bookingId=1L;
        card.technicianId=2L;
        card.openedDate=LocalDate.now();
        card.promisedDate=LocalDate.now().plusDays(1);
        card.jobStatus=status;
        card.tasks=List.of(new ServiceTask("General inspection",new BigDecimal("500.00"),false));
        return card;
    }
    @Test void createsOpenJobAndDerivesEstimate() {
        JobCard saved=service.create(card(JobCard.JobStatus.OPEN));
        assertEquals(new BigDecimal("500.00"),saved.labourEstimate);
        assertEquals(ServiceBooking.BookingStatus.JOB_CREATED,booking.bookingStatus);
    }
    @Test void rejectsDuplicateBooking() {
        when(jobs.existsByBookingId(1L)).thenReturn(true);
        assertThrows(ApiException.class,()->service.create(card(JobCard.JobStatus.OPEN)));
    }
    @Test void rejectsWrongEstimate() {
        JobCard request=card(JobCard.JobStatus.OPEN);
        request.labourEstimate=new BigDecimal("100.00");
        assertThrows(ApiException.class,()->service.create(request));
    }
    @Test void rejectsSkippingInProgress() {
        JobCard existing=card(JobCard.JobStatus.OPEN);
        existing.jobCardId=3L;
        when(jobs.findById(3L)).thenReturn(Optional.of(existing));
        assertThrows(ApiException.class,()->service.update(3L,card(JobCard.JobStatus.COMPLETED)));
    }
    @Test void rejectsDeletingCompletedJob() {
        JobCard existing=card(JobCard.JobStatus.COMPLETED);
        when(jobs.findById(3L)).thenReturn(Optional.of(existing));
        assertThrows(ApiException.class,()->service.delete(3L));
        verify(jobs,never()).delete(any());
    }
    @Test void rejectsDuplicateVehicleAfterNormalization() {
        VehicleRepository vehicles=mock(VehicleRepository.class);
        CustomerRepository customers=mock(CustomerRepository.class);
        VehicleService vehicleService=new VehicleService(vehicles,customers,bookings);
        when(vehicles.existsByRegistrationNumberIgnoreCaseAndVehicleIdNot("KA00DEMO01",0L)).thenReturn(true);
        Vehicle vehicle=new Vehicle();
        vehicle.registrationNumber="ka00 demo-01";
        assertThrows(ApiException.class,()->vehicleService.create(vehicle));
    }
}
