
-- =====================================================
-- HOSTEL MANAGEMENT SYSTEM
-- FILE: queries.sql
-- DATABASE: hostel_management
-- =====================================================

USE hostel_management;


-- =====================================================
-- SECTION 1: BASIC SELECT QUERIES
-- =====================================================

-- 1. Display all students
SELECT * FROM students;

-- 2. Display all rooms
SELECT * FROM rooms;

-- 3. Display all allocations
SELECT * FROM allocations;

-- 4. Display all payments
SELECT * FROM payments;

-- 5. Display all complaints
SELECT * FROM complaints;


-- =====================================================
-- SECTION 2: WHERE FILTERING
-- =====================================================

-- 6. Display students from IC branch
SELECT *
FROM students
WHERE branch = 'IC';

-- 7. Display active allocations
SELECT *
FROM allocations
WHERE status = 'ACTIVE';

-- 8. Display rooms with available capacity
SELECT *
FROM rooms
WHERE occupied_count < capacity;

-- 9. Display pending payments
SELECT *
FROM payments
WHERE payment_status = 'PENDING';

-- 10. Display open complaints
SELECT *
FROM complaints
WHERE status = 'OPEN';


-- =====================================================
-- SECTION 3: SORTING AND AGGREGATE FUNCTIONS
-- =====================================================

-- 11. Display students in alphabetical order
SELECT *
FROM students
ORDER BY student_name ASC;

-- 12. Display rooms by capacity (highest first)
SELECT *
FROM rooms
ORDER BY capacity DESC;

-- 13. Count total students
SELECT COUNT(*) AS total_students
FROM students;

-- 14. Count total rooms
SELECT COUNT(*) AS total_rooms
FROM rooms;

-- 15. Calculate total paid amount
SELECT SUM(amount) AS total_paid_amount
FROM payments
WHERE payment_status = 'PAID';

-- 16. Count complaints by status
SELECT status, COUNT(*) AS total_complaints
FROM complaints
GROUP BY status;


-- =====================================================
-- SECTION 4: JOIN QUERIES
-- =====================================================

-- 17. Display students with their currently allocated rooms
SELECT
    s.student_name,
    s.usn,
    r.room_number,
    a.status
FROM students s
INNER JOIN allocations a
    ON s.student_id = a.student_id
INNER JOIN rooms r
    ON a.room_id = r.room_id
WHERE a.status = 'ACTIVE';

-- 18. Display all students and their allocation history
SELECT
    s.student_name,
    r.room_number,
    a.allocation_date,
    a.vacate_date,
    a.status
FROM students s
LEFT JOIN allocations a
    ON s.student_id = a.student_id
LEFT JOIN rooms r
    ON a.room_id = r.room_id;

-- 19. Display payment details with student names
SELECT
    s.student_name,
    p.amount,
    p.payment_date,
    p.payment_status
FROM students s
INNER JOIN payments p
    ON s.student_id = p.student_id;

-- 20. Display complaints with student names
SELECT
    s.student_name,
    c.complaint_text,
    c.complaint_date,
    c.status
FROM students s
INNER JOIN complaints c
    ON s.student_id = c.student_id;


-- =====================================================
-- SECTION 5: SUBQUERIES
-- =====================================================

-- 21. Find students who made payments greater
-- than the average payment amount
SELECT DISTINCT s.student_name
FROM students s
JOIN payments p
    ON s.student_id = p.student_id
WHERE p.amount > (
    SELECT AVG(amount)
    FROM payments
);

-- 22. Find rooms with occupancy greater
-- than average room occupancy
SELECT
    room_number,
    occupied_count
FROM rooms
WHERE occupied_count > (
    SELECT AVG(occupied_count)
    FROM rooms
);

-- 23. Find students who have not submitted complaints
SELECT student_name
FROM students s
WHERE NOT EXISTS (
    SELECT 1
    FROM complaints c
    WHERE c.student_id = s.student_id
);


-- =====================================================
-- SECTION 6: UPDATE AND DELETE DEMONSTRATION
-- =====================================================

-- 24. UPDATE: Demonstrate changing complaint status
-- WARNING: This modifies actual data if executed.
-- Do not execute unless you intend to change the record.

-- UPDATE complaints
-- SET status = 'RESOLVED'
-- WHERE complaint_id = 2;


-- 25. DELETE: Demonstrate deleting a payment record
-- WARNING: This deletes actual data if executed.
-- Do not execute unless you intend to delete the record.

-- DELETE FROM payments
-- WHERE payment_id = 6;


-- =====================================================
-- SECTION 7: ADDITIONAL SQL CONCEPTS
-- =====================================================

-- 26. DISTINCT: Display unique student branches
SELECT DISTINCT branch
FROM students;

-- 27. LIKE: Find students whose names start with V
SELECT *
FROM students
WHERE student_name LIKE 'V%';

-- 28. BETWEEN: Display payments between 10000 and 20000
SELECT *
FROM payments
WHERE amount BETWEEN 10000 AND 20000;

-- 29. AVG, MIN, MAX: Display payment statistics
SELECT
    AVG(amount) AS average_payment,
    MIN(amount) AS minimum_payment,
    MAX(amount) AS maximum_payment
FROM payments;

-- 30. HAVING: Display floors containing more than one room
SELECT
    floor,
    COUNT(*) AS total_rooms
FROM rooms
GROUP BY floor
HAVING COUNT(*) > 1;

-- 31. INSERT: Demonstrate inserting a sample complaint
-- Use a transaction so the test record is not retained.

START TRANSACTION;

INSERT INTO complaints
    (student_id, complaint_text, complaint_date, status)
VALUES
    (1, 'Test complaint for SQL demonstration',
     '2026-12-29', 'OPEN');

-- Verify the inserted complaint
SELECT *
FROM complaints
WHERE complaint_text = 'Test complaint for SQL demonstration';

-- Undo the test insertion
ROLLBACK;


-- =====================================================
-- SECTION 8: VIEW QUERIES
-- =====================================================

-- 32. Display student allocation view
SELECT *
FROM student_allocation_view;

-- 33. Display payment summary view
SELECT *
FROM payment_summary_view;


-- =====================================================
-- END OF QUERIES.SQL
-- TOTAL: 33 NUMBERED QUERIES
-- =====================================================
