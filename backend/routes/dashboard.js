
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET: Fetch dashboard statistics
router.get("/stats", (req, res) => {
  const sql = `
    SELECT
      (SELECT COUNT(*) FROM students) AS total_students,
      (SELECT COUNT(*) FROM rooms) AS total_rooms,
      (SELECT COUNT(*) FROM allocations WHERE status = 'ACTIVE') AS active_allocations,
      (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE payment_status = 'PAID') AS total_paid,
      (SELECT COUNT(*) FROM payments WHERE payment_status = 'PENDING') AS pending_payments,
      (SELECT COUNT(*) FROM complaints WHERE status = 'OPEN') AS open_complaints,
      (SELECT COALESCE(SUM(occupied_count), 0) FROM rooms) AS occupied_beds,
      (SELECT COALESCE(SUM(capacity), 0) FROM rooms) AS total_beds
  `;

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json(result[0]);
  });
});

module.exports = router;
