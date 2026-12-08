const colors = {
  booked: "blue",
  "checked-in": "teal",
  "in-consultation": "orange",
  completed: "green",
  cancelled: "grey"
};

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  const formattedDate = new Date(date).toLocaleDateString("en-GB");

  return (
    <div className="appointment-card">
      <h3>{appointmentNo}</h3>

      <span
        className="badge"
        style={{ backgroundColor: colors[status] || "grey" }}
      >
        {status}
      </span>

      <p>Doctor: {doctorName}</p>
      <p>Date: {formattedDate}</p>
      <p>Time: {timeSlot}</p>
      <p>Visit Type: {visitType}</p>

      {visitType === "video" && (
        <span className="video-tag">VIDEO</span>
      )}

      <p>Fee: ₹{fee}</p>

      {status === "booked" && (
        <button onClick={() => onCancel(appointmentNo)}>
          Cancel
        </button>
      )}
    </div>
  );
}