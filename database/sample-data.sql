-- Optional demo dataset. Run once against an empty database after schema.sql.
-- Names and contact values are fictional demonstration records.
USE vehicle_service;
START TRANSACTION;
INSERT INTO customers(customer_code,full_name,phone,email,address) VALUES
('CUS-001','Sample Customer A','9000000001','customer-a@example.test','Demo address A'),
('CUS-002','Sample Customer B','9000000002','customer-b@example.test','Demo address B'),
('CUS-003','Sample Customer C','9000000003','customer-c@example.test','Demo address C');
INSERT INTO vehicles(registration_number,make,model,year,fuel_type,customer_id,odometer_reading) VALUES
('KA00DEMO01','Hyundai','i20',2022,'PETROL',(SELECT customer_id FROM customers WHERE customer_code='CUS-001'),32000),
('KA00DEMO02','Tata','Nexon',2023,'DIESEL',(SELECT customer_id FROM customers WHERE customer_code='CUS-002'),18000),
('KA00DEMO03','Maruti Suzuki','Swift',2021,'PETROL',(SELECT customer_id FROM customers WHERE customer_code='CUS-003'),41000);
INSERT INTO technicians(technician_code,full_name,skill_area,phone,availability_status) VALUES
('TECH-001','Demo Technician A','General service','9000000011','AVAILABLE'),
('TECH-002','Demo Technician B','Brake and suspension','9000000012','AVAILABLE'),
('TECH-003','Demo Technician C','Electrical','9000000013','BUSY');
INSERT INTO service_bookings(booking_number,vehicle_id,booking_date,preferred_date,complaint,booking_status) VALUES
('BK-001',(SELECT vehicle_id FROM vehicles WHERE registration_number='KA00DEMO01'),CURDATE()-INTERVAL 3 DAY,CURDATE()-INTERVAL 2 DAY,'Periodic service','JOB_CREATED'),
('BK-002',(SELECT vehicle_id FROM vehicles WHERE registration_number='KA00DEMO02'),CURDATE()-INTERVAL 1 DAY,CURDATE(),'Brake noise','JOB_CREATED'),
('BK-003',(SELECT vehicle_id FROM vehicles WHERE registration_number='KA00DEMO03'),CURDATE(),CURDATE()+INTERVAL 2 DAY,'General inspection','BOOKED');
INSERT INTO job_cards(job_card_number,booking_id,technician_id,opened_date,promised_date,labour_estimate,job_status,completion_notes,task_details) VALUES
('JC-001',(SELECT booking_id FROM service_bookings WHERE booking_number='BK-001'),(SELECT technician_id FROM technicians WHERE technician_code='TECH-001'),CURDATE()-INTERVAL 2 DAY,CURDATE()-INTERVAL 1 DAY,800,'IN_PROGRESS',NULL,'[{"description":"Periodic inspection","labourCharge":800,"completed":false}]'),
('JC-002',(SELECT booking_id FROM service_bookings WHERE booking_number='BK-002'),(SELECT technician_id FROM technicians WHERE technician_code='TECH-002'),CURDATE(),CURDATE()+INTERVAL 1 DAY,500,'OPEN',NULL,'[{"description":"Brake inspection","labourCharge":500,"completed":false}]');
COMMIT;
