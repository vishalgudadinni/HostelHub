USE hostel_management;

-- =========================================
-- HOSTEL MANAGEMENT SYSTEM
-- SAMPLE DATA INSERTION
-- =========================================

-- 1. INSERT STUDENTS
INSERT INTO students
(student_id, usn, student_name, branch, phone, email)
VALUES
(1, '1CD24IC063', 'Vishal R Gudadinni', 'IC', NULL, NULL),
(2, '1CD24IC062', 'Vinayak Jinaral', 'IC', NULL, NULL),
(3, '1CD24IC060', 'Vignesh', 'IC', NULL, NULL),
(4, 'EXAMPLE001', 'Example Student A', 'CS', NULL, NULL),
(5, 'EXAMPLE002', 'Example Student B', 'EC', NULL, NULL);


-- 2. INSERT ROOMS
-- occupied_count represents current active allocations

INSERT INTO rooms
(room_id, room_number, floor, capacity, room_type, occupied_count)
VALUES
(1, 'R101', 1, 3, 'Triple', 2),
(2, 'R102', 1, 2, 'Double', 1),
(3, 'R201', 2, 2, 'Double', 0),
(4, 'R202', 2, 1, 'Single', 0);


-- 3. INSERT ALLOCATIONS
-- Historical and active room allocations

INSERT INTO allocations
(allocation_id, student_id, room_id, allocation_date, vacate_date, status)
VALUES
(1, 1, 1, '2026-08-01', NULL, 'ACTIVE'),
(2, 2, 1, '2026-08-02', NULL, 'ACTIVE'),
(3, 3, 2, '2026-08-05', '2026-12-29', 'VACATED'),
(4, 4, 3, '2026-08-10', '2026-08-31', 'VACATED'),
(5, 4, 2, '2026-09-01', NULL, 'ACTIVE'),
(6, 5, 3, '2026-09-05', '2026-11-30', 'VACATED');


-- 4. INSERT PAYMENTS

INSERT INTO payments
(payment_id, student_id, amount, payment_date, payment_status)
VALUES
(1, 1, 25000.00, '2026-08-01', 'PAID'),
(2, 2, 15000.00, '2026-08-03', 'PAID'),
(3, 2, 10000.00, '2026-12-01', 'PENDING'),
(4, 3, 25000.00, '2026-12-01', 'PENDING'),
(5, 4, 20000.00, '2026-09-01', 'PAID'),
(6, 1, 5000.00, '2026-10-05', 'PAID');


-- 5. INSERT COMPLAINTS

INSERT INTO complaints
(complaint_id, student_id, complaint_text, complaint_date, status)
VALUES
(1, 1, 'Ceiling fan is not working', '2026-09-10', 'RESOLVED'),
(2, 2, 'Water leakage in bathroom', '2026-11-15', 'OPEN'),
(3, 3, 'Wi-Fi signal is weak', '2026-12-05', 'OPEN'),
(4, 4, 'Study table is damaged', '2026-12-18', 'OPEN');


-- =========================================
-- VERIFY INSERTED DATA
-- =========================================

SELECT * FROM students;
SELECT * FROM rooms;
SELECT * FROM allocations;
SELECT * FROM payments;
SELECT * FROM complaints;

-- =========================================
-- END OF SAMPLE DATA
-- =========================================