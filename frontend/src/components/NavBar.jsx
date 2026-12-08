import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function NavBar() {
  const { token, role, logout } = useAuth();

  return (
    <nav className="navbar">
      <h2>MediSlot</h2>

      <div>
        <Link to="/">Login</Link>
        {token && (
          <>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>

            {role === "doctor" && (
              <Link to="/doctor">Doctor Panel</Link>
            )}

            <button onClick={logout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}