import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import AppointmentCard from "../components/AppointmentCard";

const API = import.meta.env.VITE_API_URL;

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");

  useEffect(() => {
    async function getAppointments() {
      try {
        const response = await fetch(
          `${API}/appointments/my`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (response.status === 401) {
          logout();
          navigate("/");
          return;
        }

        const data = await response.json();

        if (!response.ok) throw new Error(data.message);

        setAppointments(data.appointments || []);
      } catch (err) {
        setError("Unable to load your appointments. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    getAppointments();
  }, [token]);

  const filtered = appointments.filter(
    (a) =>
      (status === "All" || a.status === status) &&
      (type === "All" || a.visitType === type)
  );

  async function cancelAppointment(appointmentNo) {
    const appointment = appointments.find(
      (a) => a.appointmentNo === appointmentNo
    );

    if (!appointment) return;

    try {
      const response = await fetch(
        `${API}/appointments/${appointment._id}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setAppointments((old) =>
        old.map((a) =>
          a._id === appointment._id
            ? { ...a, ...data.appointment }
            : a
        )
      );
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="panel wide">
      <h1>My Appointments</h1>

      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        {["All", "booked", "checked-in", "in-consultation", "completed", "cancelled"].map(s => (
          <option key={s}>{s}</option>
        ))}
      </select>

      <select value={type} onChange={(e) => setType(e.target.value)}>
        {["All", "in-person", "video"].map(t => (
          <option key={t}>{t}</option>
        ))}
      </select>

      {loading ? (
        <p>Loading appointments...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <div className="cards">
          {filtered.map((a) => (
            <AppointmentCard
              key={a._id}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorId?.name}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={cancelAppointment}
            />
          ))}
        </div>
      )}
    </div>
  );
}   