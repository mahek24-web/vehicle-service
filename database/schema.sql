CREATE DATABASE IF NOT EXISTS vehicle_service CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vehicle_service;

CREATE TABLE IF NOT EXISTS customers (
 customer_id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 customer_code VARCHAR(30) NOT NULL UNIQUE,
 full_name VARCHAR(100) NOT NULL,
 phone VARCHAR(20) NOT NULL,
 email VARCHAR(120),
 address VARCHAR(250)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS vehicles (
 vehicle_id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 registration_number VARCHAR(20) NOT NULL UNIQUE,
 make VARCHAR(50) NOT NULL,
 model VARCHAR(50) NOT NULL,
 year INT NOT NULL,
 fuel_type VARCHAR(20) NOT NULL,
 customer_id BIGINT NOT NULL,
 odometer_reading INT NOT NULL,
 CONSTRAINT fk_vehicle_customer FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
 CONSTRAINT ck_vehicle_year CHECK (year BETWEEN 1900 AND 2100),
 CONSTRAINT ck_odometer CHECK (odometer_reading BETWEEN 0 AND 9999999)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS service_bookings (
 booking_id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 booking_number VARCHAR(30) NOT NULL UNIQUE,
 vehicle_id BIGINT NOT NULL,
 booking_date DATE NOT NULL,
 preferred_date DATE NOT NULL,
 complaint VARCHAR(1000) NOT NULL,
 booking_status VARCHAR(20) NOT NULL,
 CONSTRAINT fk_booking_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id),
 CONSTRAINT ck_booking_date CHECK (preferred_date >= booking_date)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS technicians (
 technician_id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 technician_code VARCHAR(30) NOT NULL UNIQUE,
 full_name VARCHAR(100) NOT NULL,
 skill_area VARCHAR(100) NOT NULL,
 phone VARCHAR(20) NOT NULL,
 availability_status VARCHAR(20) NOT NULL
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS job_cards (
 job_card_id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 job_card_number VARCHAR(30) NOT NULL UNIQUE,
 booking_id BIGINT NOT NULL UNIQUE,
 technician_id BIGINT NULL,
 opened_date DATE NOT NULL,
 promised_date DATE NOT NULL,
 labour_estimate DECIMAL(12,2) NOT NULL,
 job_status VARCHAR(20) NOT NULL,
 completion_notes VARCHAR(2000),
 task_details TEXT NOT NULL,
 CONSTRAINT fk_job_booking FOREIGN KEY (booking_id) REFERENCES service_bookings(booking_id),
 CONSTRAINT fk_job_technician FOREIGN KEY (technician_id) REFERENCES technicians(technician_id),
 CONSTRAINT ck_job_dates CHECK (promised_date >= opened_date),
 CONSTRAINT ck_job_estimate CHECK (labour_estimate >= 0),
 CONSTRAINT ck_task_json CHECK (JSON_VALID(task_details))
) ENGINE=InnoDB;
