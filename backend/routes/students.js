
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET: Fetch all students
router.get("/", (req, res) => {
  const sql = "SELECT * FROM students ORDER BY student_id";

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json(result);
  });
});

// GET: Fetch student by ID
router.get("/:id", (req, res) => {
  const sql = "SELECT * FROM students WHERE student_id = ?";

  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(result[0]);
  });
});

// POST: Add a new student
router.post("/", (req, res) => {
  const { usn, student_name, branch, phone, email } = req.body;

  if (!usn || !student_name || !branch) {
    return res.status(400).json({
      message: "USN, student name and branch are required"
    });
  }

  const sql = `
    INSERT INTO students (usn, student_name, branch, phone, email)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [usn, student_name, branch, phone || null, email || null],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.status(201).json({
        message: "Student added successfully",
        student_id: result.insertId
      });
    }
  );
});

// PUT: Update student details
router.put("/:id", (req, res) => {
  const { usn, student_name, branch, phone, email } = req.body;

  if (!usn || !student_name || !branch) {
    return res.status(400).json({
      message: "USN, student name and branch are required"
    });
  }

  const sql = `
    UPDATE students
    SET usn = ?, student_name = ?, branch = ?, phone = ?, email = ?
    WHERE student_id = ?
  `;

  db.query(
    sql,
    [usn, student_name, branch, phone || null, email || null, req.params.id],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Student not found" });
      }

      res.json({ message: "Student updated successfully" });
    }
  );
});

// DELETE: Delete a student
router.delete("/:id", (req, res) => {
  const sql = "DELETE FROM students WHERE student_id = ?";

  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student deleted successfully" });
  });
});

module.exports = router;
