// Bookings API
//   GET    /api/bookings       -> list all bookings
//   POST   /api/bookings       -> create a booking
//   PUT    /api/bookings/:id   -> edit a booking
//   DELETE /api/bookings/:id   -> cancel a booking

const express = require("express");
const router = express.Router();
const { readData, writeData } = require("../utils/jsonStore");

const FIELDS = ["roomId", "clubName", "date", "startTime", "endTime", "purpose", "bookedBy"];
const REQUIRED = ["roomId", "clubName", "date", "startTime", "endTime"];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

// Keep only known fields, as trimmed strings.
function pickFields(source) {
  const result = {};
  for (const field of FIELDS) {
    const value = source[field];
    result[field] = typeof value === "string" ? value.trim() : "";
  }
  return result;
}

// Returns { status, error } if the booking is not allowed, otherwise null.
function findProblem(booking, others) {
  const missing = REQUIRED.filter((field) => !booking[field]);
  if (missing.length > 0) {
    return { status: 400, error: `Missing required fields: ${missing.join(", ")}` };
  }
  if (!readData("rooms.json").some((room) => room.id === booking.roomId)) {
    return { status: 400, error: "That room does not exist" };
  }
  if (!isRealDate(booking.date)) {
    return { status: 400, error: "Date must be a real date in YYYY-MM-DD format" };
  }
  if (!TIME.test(booking.startTime) || !TIME.test(booking.endTime)) {
    return { status: 400, error: "Times must be in 24-hour HH:MM format" };
  }
  if (booking.endTime <= booking.startTime) {
    return { status: 400, error: "End time must be after start time" };
  }
  // Back-to-back bookings (one ends as the next starts) are fine.
  const clash = others.find(
    (other) =>
      other.roomId === booking.roomId &&
      other.date === booking.date &&
      booking.startTime < other.endTime &&
      booking.endTime > other.startTime
  );
  if (clash) {
    return {
      status: 409,
      error: `Room is already booked from ${clash.startTime} to ${clash.endTime} on ${clash.date}`,
    };
  }
  return null;
}

function newId(bookings) {
  let id = Date.now();
  while (bookings.some((b) => b.id === String(id))) id += 1;
  return String(id);
}

router.get("/", (req, res) => {
  res.json(readData("bookings.json"));
});

router.post("/", (req, res) => {
  const bookings = readData("bookings.json");
  const fields = pickFields(req.body || {});
  const problem = findProblem(fields, bookings);
  if (problem) return res.status(problem.status).json({ error: problem.error });

  const booking = { id: newId(bookings), ...fields };
  writeData("bookings.json", [...bookings, booking]);
  res.status(201).json(booking);
});

router.put("/:id", (req, res) => {
  const bookings = readData("bookings.json");
  const existing = bookings.find((b) => b.id === req.params.id);
  if (!existing) return res.status(404).json({ error: "Booking not found" });

  const fields = pickFields({ ...existing, ...(req.body || {}) });
  const others = bookings.filter((b) => b.id !== existing.id);
  const problem = findProblem(fields, others);
  if (problem) return res.status(problem.status).json({ error: problem.error });

  const updated = { id: existing.id, ...fields };
  writeData("bookings.json", bookings.map((b) => (b.id === existing.id ? updated : b)));
  res.json(updated);
});

router.delete("/:id", (req, res) => {
  const bookings = readData("bookings.json");
  const remaining = bookings.filter((b) => b.id !== req.params.id);
  if (remaining.length === bookings.length) {
    return res.status(404).json({ error: "Booking not found" });
  }
  writeData("bookings.json", remaining);
  res.status(200).json({ message: "Booking canceled" });
});

module.exports = router;
