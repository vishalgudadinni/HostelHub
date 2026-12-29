
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET: Fetch all allocations
router.get("/", (req, res) => {
  const sql = `
    SELECT
      a.allocation_id,
      a.student_id,
      s.student_name,
      s.usn,
      a.room_id,
      r.room_number,
      a.allocation_date,
      a.vacate_date,
      a.status
    FROM allocations a
    JOIN students s ON a.student_id = s.student_id
    JOIN rooms r ON a.room_id = r.room_id
    ORDER BY a.allocation_id
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

// GET: Fetch allocation by ID
router.get("/:id", (req, res) => {
  const sql = `
    SELECT
      a.allocation_id,
      a.student_id,
      s.student_name,
      s.usn,
      a.room_id,
      r.room_number,
      a.allocation_date,
      a.vacate_date,
      a.status
    FROM allocations a
    JOIN students s ON a.student_id = s.student_id
    JOIN rooms r ON a.room_id = r.room_id
    WHERE a.allocation_id = ?
  `;

  db.query(sql, [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    if (result.length === 0) {
      return res.status(404).json({ message: "Allocation not found" });
    }

    res.json(result[0]);
  });
});

// POST: Create a new active allocation
router.post("/", (req, res) => {
  const { student_id, room_id, allocation_date } = req.body;

  if (
    !Number.isInteger(Number(student_id)) ||
    Number(student_id) <= 0 ||
    !Number.isInteger(Number(room_id)) ||
    Number(room_id) <= 0 ||
    !allocation_date
  ) {
    return res.status(400).json({
      message: "Valid student ID, room ID and allocation date are required"
    });
  }

  const sql = `
    INSERT INTO allocations (student_id, room_id, allocation_date, status)
    VALUES (?, ?, ?, 'ACTIVE')
  `;

  db.query(
    sql,
    [student_id, room_id, allocation_date],
    (err, result) => {
      if (err) {
        if (err.code === "ER_SIGNAL_EXCEPTION") {
          return res.status(409).json({ message: err.message });
        }

        if (err.code === "ER_NO_REFERENCED_ROW_2") {
          return res.status(400).json({
            message: "Student or room does not exist"
          });
        }

        return res.status(500).json({ error: err.message });
      }

      res.status(201).json({
        message: "Allocation created successfully",
        allocation_id: result.insertId
      });
    }
  );
});

// PUT: Change allocation status
router.put("/:id", (req, res) => {
  const { status } = req.body;

  if (!["ACTIVE", "VACATED"].includes(status)) {
    return res.status(400).json({
      message: "Status must be ACTIVE or VACATED"
    });
  }

  const sql = `
    UPDATE allocations
    SET status = ?,
        vacate_date = CASE
          WHEN ? = 'VACATED' THEN COALESCE(vacate_date, CURDATE())
          ELSE NULL
        END
    WHERE allocation_id = ?
  `;

  db.query(sql, [status, status, req.params.id], (err, result) => {
    if (err) {
      if (err.code === "ER_SIGNAL_EXCEPTION") {
        return res.status(409).json({ message: err.message });
      }

      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Allocation not found" });
    }

    res.json({ message: "Allocation status updated successfully" });
  });
});

module.exports = router;
