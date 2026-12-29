
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET: Fetch all payments
router.get("/", (req, res) => {
  const sql = `
    SELECT
      p.payment_id,
      p.student_id,
      s.student_name,
      s.usn,
      p.amount,
      p.payment_date,
      p.payment_status
    FROM payments p
    JOIN students s ON p.student_id = s.student_id
    ORDER BY p.payment_id
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

// GET: Fetch payment by ID
router.get("/:id", (req, res) => {
  const sql = `
    SELECT
      p.payment_id,
      p.student_id,
      s.student_name,
      s.usn,
      p.amount,
      p.payment_date,
      p.payment_status
    FROM payments p
    JOIN students s ON p.student_id = s.student_id
    WHERE p.payment_id = ?
  `;

  db.query(sql, [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    if (result.length === 0) {
      return res.status(404).json({ message: "Payment not found" });
    }

    res.json(result[0]);
  });
});

// POST: Add a new payment
router.post("/", (req, res) => {
  const { student_id, amount, payment_date, payment_status } = req.body;

  if (
    !Number.isInteger(Number(student_id)) ||
    Number(student_id) <= 0 ||
    amount == null ||
    !Number.isFinite(Number(amount)) ||
    Number(amount) <= 0 ||
    !payment_date ||
    !["PAID", "PENDING"].includes(payment_status)
  ) {
    return res.status(400).json({
      message: "Valid student ID, positive amount, payment date and payment status are required"
    });
  }

  const sql = `
    INSERT INTO payments (student_id, amount, payment_date, payment_status)
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    sql,
    [student_id, amount, payment_date, payment_status],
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
        message: "Payment added successfully",
        payment_id: result.insertId
      });
    }
  );
});

// PUT: Update payment details
router.put("/:id", (req, res) => {
  const { student_id, amount, payment_date, payment_status } = req.body;

  if (
    !Number.isInteger(Number(student_id)) ||
    Number(student_id) <= 0 ||
    amount == null ||
    !Number.isFinite(Number(amount)) ||
    Number(amount) <= 0 ||
    !payment_date ||
    !["PAID", "PENDING"].includes(payment_status)
  ) {
    return res.status(400).json({
      message: "Valid student ID, positive amount, payment date and payment status are required"
    });
  }

  const sql = `
    UPDATE payments
    SET student_id = ?,
        amount = ?,
        payment_date = ?,
        payment_status = ?
    WHERE payment_id = ?
  `;

  db.query(
    sql,
    [student_id, amount, payment_date, payment_status, req.params.id],
    (err, result) => {
      if (err) {
        if (err.code === "ER_NO_REFERENCED_ROW_2") {
          return res.status(400).json({
            message: "Student does not exist"
          });
        }

        return res.status(500).json({ error: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Payment not found" });
      }

      res.json({ message: "Payment updated successfully" });
    }
  );
});

module.exports = router;
