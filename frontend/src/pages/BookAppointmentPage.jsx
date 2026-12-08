import { useEffect, useState } from "react";
import { useAuth } from "../AuthContext";

const API = import.meta.env.VITE_API_URL;

export default function BookAppointmentPage() {
  const { token } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [visitType, setVisitType] = useState("in-person");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`${API}/doctors`)
      .then((res) => res.json())
      .then((data) => setDoctors(data.doctors || []))
      .catch(() => setMessage("Unable to load doctors"));
  }, []);

  const selectedDoctor = doctors.find(
    (d) => d._id === doctor
  );

  // Fee is derived during render
  const fee = selectedDoctor
    ? Math.round(
        selectedDoctor.consultationFee *
        (visitType === "video" ? 0.8 : 1)
      )
    : 0;

  async function handleBooking(e) {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          doctorId: doctor,
          date,
          timeSlot,
          visitType
        })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setMessage(
        "Appointment booked! Number: " +
        data.appointment.appointmentNo
      );
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <div className="panel">
      <h1>Book Appointment</h1>

      <form onSubmit={handleBooking}>
        <label>Choose Doctor</label>

        <select
          value={doctor}
          onChange={(e) => setDoctor(e.target.value)}
          required
        >
          <option value="">Select Doctor</option>

          {doctors.filter(d => d.isAvailable).map((d) => (
            <option key={d._id} value={d._id}>
              {d.name} - {d.specialization} (₹{d.consultationFee})
            </option>
          ))}
        </select>

        <label>Date</label>

        <input
          type="date"
          min={new Date().toISOString().slice(0, 10)}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <label>Time Slot</label>

        <select
          value={timeSlot}
          onChange={(e) => setTimeSlot(e.target.value)}
        >
          {[
            "09:00", "09:30", "10:00", "10:30",
            "11:00", "11:30", "12:00", "12:30"
          ].map((slot) => (
            <option key={slot} value={slot}>
              {slot}
            </option>
          ))}
        </select>

        <label>Visit Type</label>

        <select
          value={visitType}
          onChange={(e) => setVisitType(e.target.value)}
        >
          <option value="in-person">In-person</option>
          <option value="video">Video</option>
        </select>

        <h3>Payable fee: ₹{fee}</h3>

        <button type="submit">Confirm Booking</button>
      </form>

      <p>{message}</p>
    </div>
  );
}