
import { useEffect, useState } from "react";
import { useAuth } from "../AuthContext";

const API = import.meta.env.VITE_API_URL;

const TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30"
];

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isValidAppointmentDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  if (year < 1 || year > 9999) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;

  const daysInMonth = new Date(
    Date.UTC(year, month, 0)
  ).getUTCDate();

  if (day > daysInMonth) return false;

  return value >= getTodayDate();
}

export default function BookAppointmentPage() {
  const { token } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [visitType, setVisitType] = useState("in-person");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Load doctors from backend
  useEffect(() => {
    async function loadDoctors() {
      try {
        const response = await fetch(`${API}/doctors`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load doctors");
        }

        setDoctors(data.doctors || []);
      } catch (error) {
        setMessage(error.message || "Unable to load doctors");
      }
    }

    loadDoctors();
  }, []);

  // Format date as YYYY-MM-DD
  function handleDateChange(value) {
    const digits = value.replace(/\D/g, "").slice(0, 8);

    let formatted = digits;

    if (digits.length > 4) {
      formatted = digits.slice(0, 4) + "-" + digits.slice(4);
    }

    if (digits.length > 6) {
      formatted =
        digits.slice(0, 4) +
        "-" +
        digits.slice(4, 6) +
        "-" +
        digits.slice(6, 8);
    }

    setDate(formatted);
    setMessage("");
  }

  // Find currently selected doctor
  const selectedDoctor = doctors.find(
    (d) => d._id === doctor
  );

  // Read the selected doctor's consultation fee
  const doctorFee = selectedDoctor
    ? Number(
        selectedDoctor.consultationFee ??
        selectedDoctor.fee ??
        0
      )
    : 0;

  // Dynamically calculate payable fee
  const fee = selectedDoctor
    ? Math.round(
        visitType === "video"
          ? doctorFee * 0.8
          : doctorFee
      )
    : 0;

  // Book appointment
  async function handleBooking(e) {
    e.preventDefault();
    setMessage("");

    if (!doctor) {
      setMessage("Please select a doctor.");
      return;
    }

    if (!selectedDoctor || doctorFee <= 0) {
      setMessage("Selected doctor's consultation fee is invalid.");
      return;
    }

    if (!isValidAppointmentDate(date)) {
      setMessage(
        "Enter a valid future date in YYYY-MM-DD format."
      );
      return;
    }

    if (!TIME_SLOTS.includes(timeSlot)) {
      setMessage("Please select a valid time slot.");
      return;
    }

    try {
      setLoading(true);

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

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to book appointment."
        );
      }

      const appointmentNo =
        data.appointment?.appointmentNo ||
        data.appointmentNo;

      setMessage(
        appointmentNo
          ? `Appointment booked successfully! Number: ${appointmentNo}`
          : "Appointment booked successfully!"
      );

      setDate("");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel">
      <h1>Book Appointment</h1>

      <form onSubmit={handleBooking}>
        <label>Choose Doctor</label>

        <select
          value={doctor}
          onChange={(e) => {
            setDoctor(e.target.value);
            setMessage("");
          }}
          required
        >
          <option value="">Select Doctor</option>

          {doctors
            .filter((d) => d.isAvailable)
            .map((d) => {
              const currentFee = Number(
                d.consultationFee ?? d.fee ?? 0
              );

              return (
                <option key={d._id} value={d._id}>
                  {d.name} - {d.specialization} (₹{currentFee})
                </option>
              );
            })}
        </select>

        <label htmlFor="appointment-date">Date</label>

        <input
          id="appointment-date"
          type="text"
          placeholder="YYYY-MM-DD"
          value={date}
          onChange={(e) => handleDateChange(e.target.value)}
          maxLength={10}
          inputMode="numeric"
          autoComplete="off"
          required
        />

        <small>
          Enter date as YYYY-MM-DD (example: 2026-12-15).
        </small>

        <label>Time Slot</label>

        <select
          value={timeSlot}
          onChange={(e) => setTimeSlot(e.target.value)}
          required
        >
          {TIME_SLOTS.map((slot) => (
            <option key={slot} value={slot}>
              {slot}
            </option>
          ))}
        </select>

        <label>Visit Type</label>

        <select
          value={visitType}
          onChange={(e) => {
            setVisitType(e.target.value);
            setMessage("");
          }}
          required
        >
          <option value="in-person">In-person</option>
          <option value="video">Video</option>
        </select>

        <h3>Payable fee: ₹{fee}</h3>

        <button type="submit" disabled={loading}>
          {loading ? "Booking..." : "Confirm Booking"}
        </button>
      </form>

      {message && <p role="status">{message}</p>}
    </div>
  );
}
