import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../AuthContext";
import AppointmentCard from "../components/AppointmentCard";

const API = import.meta.env.VITE_API_URL;

export default function MyAppointmentsPage() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  useEffect(() => {
    const fetchAppointments = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (response.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Unable to load appointments");
        }

        setAppointments(data.appointments || []);
      } catch (err) {
        setError("Unable to load your appointments. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchAppointments();
    }
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const selected = appointments.find(
      item => item.appointmentNo === appointmentNo
    );

    if (!selected) return;

    try {
      const response = await fetch(
        `${API}/appointments/${selected._id}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }

      if (!response.ok) {
        alert(data.message || "Unable to cancel appointment");
        return;
      }

      setAppointments(current =>
        current.map(item =>
          item._id === selected._id ? data.appointment : item
        )
      );
    } catch (err) {
      alert("Unable to cancel appointment. Please try again.");
    }
  };

  const filteredAppointments = appointments.filter(item => {
    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;

    const matchesType =
      typeFilter === "All" || item.visitType === typeFilter;

    return matchesStatus && matchesType;
  });

  if (loading) {
    return <div className="page-container">Loading your appointments...</div>;
  }

  if (error) {
    return <div className="page-container error-message">{error}</div>;
  }

  return (
    <main className="page-container">
      <div className="page-heading">
        <div>
          <p className="eyebrow">PATIENT DASHBOARD</p>
          <h1>My Appointments</h1>
          <p>View and manage your clinic appointments.</p>
        </div>
      </div>

      <div className="filter-row">
        <label>
          Status
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">Booked</option>
            <option value="checked-in">Checked-in</option>
            <option value="in-consultation">In-consultation</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>

        <label>
          Visit type
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="empty-state">
          <h3>No appointments found</h3>
          <p>Try changing your filters or book a new appointment.</p>
        </div>
      ) : (
        <div className="appointment-list">
          {filteredAppointments.map(item => (
            <AppointmentCard
              key={item._id}
              appointmentNo={item.appointmentNo}
              doctorName={item.doctorId?.name || "Doctor"}
              date={item.date}
              timeSlot={item.timeSlot}
              visitType={item.visitType}
              status={item.status}
              fee={item.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </main>
  );
}