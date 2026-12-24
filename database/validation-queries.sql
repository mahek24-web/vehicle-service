USE vehicle_service;
SHOW TABLES;
SELECT * FROM customers;
SELECT * FROM vehicles;
SELECT * FROM service_bookings;
SELECT * FROM technicians;
SELECT * FROM job_cards;
SELECT table_name,column_name,referenced_table_name,referenced_column_name
FROM information_schema.key_column_usage
WHERE table_schema='vehicle_service' AND referenced_table_name IS NOT NULL;
SELECT j.job_card_number,b.booking_number,v.registration_number,c.full_name,
 t.full_name AS technician,j.job_status,j.labour_estimate,j.promised_date
FROM job_cards j JOIN service_bookings b ON j.booking_id=b.booking_id
JOIN vehicles v ON b.vehicle_id=v.vehicle_id
JOIN customers c ON v.customer_id=c.customer_id
LEFT JOIN technicians t ON j.technician_id=t.technician_id;
SELECT * FROM job_cards WHERE job_status IN ('COMPLETED','DELIVERED');
SELECT * FROM job_cards WHERE promised_date<CURDATE() AND job_status NOT IN ('COMPLETED','DELIVERED');
