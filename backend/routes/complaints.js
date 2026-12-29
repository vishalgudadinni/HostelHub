
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET: Fetch all complaints
router.get("/", (req, res) => {
  const sql = `
    SELECT
      c.complaint_id,
      c.student_id,
      s.student_name,
      s.usn,
      c.complaint_text,
      c.complaint_date,
      c.status
    FROM complaints c
    JOIN students s ON c.student_id = s.student_id
    ORDER BY c.complaint_id
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

// GET: Fetch complaint by ID
router.get("/:id", (req, res) => {
  const sql = `
    SELECT
      c.complaint_id,
      c.student_id,
      s.student_name,
      s.usn,
      c.complaint_text,
      c.complaint_date,
      c.status
    FROM complaints c
    JOIN students s ON c.student_id = s.student_id
    WHERE c.complaint_id = ?
  `;

  db.query(sql, [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    if (result.length === 0) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json(result[0]);
  });
});

// POST: Add a new complaint
router.post("/", (req, res) => {
  const { student_id, complaint_text, complaint_date } = req.body;

  if (
    !Number.isInteger(Number(student_id)) ||
    Number(student_id) <= 0 ||
    !complaint_text ||
    !complaint_text.trim() ||
    !complaint_date
  ) {
    return res.status(400).json({
      message: "Student ID, complaint text and complaint date are required"
    });
  }

  const sql = `
    INSERT INTO complaints (student_id, complaint_text, complaint_date)
    VALUES (?, ?, ?)
  `;

  db.query(
    sql,
    [student_id, complaint_text.trim(), complaint_date],
    (err, result) => {
      if (err) {
        if (err.code === "ER_NO_REFERENCED_ROW_2") {
          return res.status(400).json({
            message: "Student does not exist"
          });
        }

        return res.status(500).json({ error: err.message });
      }

      res.status(201).json({
        message: "Complaint added successfully",
        complaint_id: result.insertId
      });
    }
  );
});

// PUT: Update complaint status
router.put("/:id", (req, res) => {
  const { status } = req.body;

  if (!["OPEN", "RESOLVED"].includes(status)) {
    return res.status(400).json({
      message: "Status must be OPEN or RESOLVED"
    });
  }

  const sql = `
    UPDATE complaints
    SET status = ?
    WHERE complaint_id = ?
  `;

  db.query(sql, [status, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json({ message: "Complaint status updated successfully" });
  });
});

module.exports = router;
