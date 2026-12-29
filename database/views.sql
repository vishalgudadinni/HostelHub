
USE hostel_management;

-- =========================================
-- VIEW 1: STUDENT ALLOCATION VIEW
-- Displays student details with room allocation
-- =========================================

CREATE OR REPLACE VIEW student_allocation_view AS
SELECT
    s.student_id,
    s.usn,
    s.student_name,
    s.branch,
    a.allocation_id,
    a.allocation_date,
    a.vacate_date,
    a.status AS allocation_status,
    r.room_id,
    r.room_number,
    r.floor,
    r.room_type
FROM students s
LEFT JOIN allocations a
    ON s.student_id = a.student_id
LEFT JOIN rooms r
    ON a.room_id = r.room_id;


-- =========================================
-- VIEW 2: PAYMENT SUMMARY VIEW
-- Displays payment summary for each student
-- =========================================

CREATE OR REPLACE VIEW payment_summary_view AS
SELECT
    s.student_id,
    s.usn,
    s.student_name,
    COUNT(p.payment_id) AS total_payments,

    COALESCE(
        SUM(
            CASE
                WHEN p.payment_status = 'PAID'
                THEN p.amount
                ELSE 0
            END
        ), 0
    ) AS total_paid,

    COALESCE(
        SUM(
            CASE
                WHEN p.payment_status = 'PENDING'
                THEN p.amount
                ELSE 0
            END
        ), 0
    ) AS total_pending

FROM students s
LEFT JOIN payments p
    ON s.student_id = p.student_id
GROUP BY
    s.student_id,
    s.usn,
    s.student_name;


-- =========================================
-- VERIFY VIEWS
-- =========================================

SELECT * FROM student_allocation_view;

SELECT * FROM payment_summary_view;

-- =========================================
-- END OF VIEWS
-- =========================================
