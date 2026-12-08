export default function DoctorPanel() {
  return (
    <div className="panel">
      <h1>Doctor Panel</h1>
      <h3>Welcome, Doctor!</h3>

      <p>Manage patient appointments here.</p>

      <p>Appointment Status Workflow:</p>

      <ul>
        <li>Booked</li>
        <li>Checked-in</li>
        <li>In-consultation</li>
        <li>Completed</li>
      </ul>
    </div>
  );
}