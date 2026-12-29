
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET: Fetch all rooms
router.get("/", (req, res) => {
  const sql = "SELECT * FROM rooms ORDER BY room_id";

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

// GET: Fetch room by ID
router.get("/:id", (req, res) => {
  const sql = "SELECT * FROM rooms WHERE room_id = ?";

  db.query(sql, [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    if (result.length === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json(result[0]);
  });
});

// POST: Add a new room
router.post("/", (req, res) => {
  const { room_number, floor, capacity, room_type } = req.body;

  if (!room_number || floor == null || capacity == null || !room_type) {
    return res.status(400).json({
      message: "Room number, floor, capacity and room type are required"
    });
  }

  if (!Number.isInteger(Number(floor)) ||
      !Number.isInteger(Number(capacity)) ||
      Number(capacity) <= 0 ||
      Number(floor) < 0) {
    return res.status(400).json({
      message: "Enter a valid floor and positive capacity"
    });
  }

  const sql = `
    INSERT INTO rooms (room_number, floor, capacity, room_type)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql, [room_number, floor, capacity, room_type], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    res.status(201).json({
      message: "Room added successfully",
      room_id: result.insertId
    });
  });
});

// PUT: Update room details
router.put("/:id", (req, res) => {
  const { room_number, floor, capacity, room_type } = req.body;

  if (!room_number || floor == null || capacity == null || !room_type) {
    return res.status(400).json({
      message: "Room number, floor, capacity and room type are required"
    });
  }

  if (!Number.isInteger(Number(floor)) ||
      !Number.isInteger(Number(capacity)) ||
      Number(capacity) <= 0 ||
      Number(floor) < 0) {
    return res.status(400).json({
      message: "Enter a valid floor and positive capacity"
    });
  }

  const sql = `
    UPDATE rooms
    SET room_number = ?, floor = ?, capacity = ?, room_type = ?
    WHERE room_id = ?
  `;

  db.query(sql, [room_number, floor, capacity, room_type, req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Room not found" });
      }

      res.json({ message: "Room updated successfully" });
    }
  );
});

// DELETE: Delete a room
router.delete("/:id", (req, res) => {
  const sql = "DELETE FROM rooms WHERE room_id = ?";

  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      if (err.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(409).json({
          message: "Cannot delete this room because allocation records exist"
        });
      }

      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json({ message: "Room deleted successfully" });
  });
});

module.exports = router;
