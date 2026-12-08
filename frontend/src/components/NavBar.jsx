
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function NavBar() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const loggedIn = Boolean(token && user);

  // Hide Navbar completely on Login Page
  if (location.pathname === "/") {
    return null;
  }

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        MediSlot
      </Link>

      <div className="nav-links">
        {loggedIn && (
          <>
            {user.role === "admin" && (
              <Link to="/admin">Admin Dashboard</Link>
            )}

            {user.role === "doctor" && (
              <Link to="/doctor">Doctor Panel</Link>
            )}

            {user.role === "patient" && (
              <>
                <Link to="/book">Book Appointment</Link>
                <Link to="/my-appointments">My Appointments</Link>
              </>
            )}

            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
