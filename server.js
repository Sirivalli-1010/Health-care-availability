const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const Doctor = require("./models/Doctor");
const Facility = require("./models/Facility");
const Appointment = require("./models/Appointment");

const app = express();
app.use(cors());
app.use(express.json());

/* ========== ADD FACILITY ========== */
app.post("/facility", async (req, res) => {
  try {
    const facility = new Facility(req.body);
    await facility.save();
    res.json(facility);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ========== ADD DOCTOR ========== */
app.post("/doctor", async (req, res) => {
  try {
    const doctor = new Doctor(req.body);
    await doctor.save();
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ========== SEARCH DOCTORS ========== */
app.get("/search-doctors", async (req, res) => {
  const { specialization } = req.query;

  const doctors = await Doctor.find({
    specialization: { $regex: specialization || "", $options: "i" }
  }).populate("facilityId");

  res.json(doctors);
});

/* ========== BOOK APPOINTMENT ========== */
app.post("/appointment", async (req, res) => {
  try {
    const { patientName, doctorId, facilityId, date } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || doctor.availableSlots <= 0)
      return res.status(400).json({ message: "No slots available" });

    const appointment = new Appointment({
      patientName,
      doctorId,
      facilityId,
      date
    });

    await appointment.save();

    doctor.availableSlots -= 1;
    await doctor.save();

    res.json({ message: "Appointment booked" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ========== MY APPOINTMENTS ========== */
app.get("/my-appointments/:name", async (req, res) => {
  const appointments = await Appointment.find({
    patientName: req.params.name
  })
    .populate("doctorId")
    .populate("facilityId");

  res.json(appointments);
});

/* ========== DB CONNECT ========== */
mongoose.connect("mongodb://127.0.0.1:27017/ruralhealth")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

app.listen(5000, () => console.log("Server running on port 5000"));