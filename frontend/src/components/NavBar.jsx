
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function NavBar() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const isLoggedIn = Boolean(token && user);

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <nav className="navbar">
      <Link to={isLoggedIn ? "/book" : "/"} className="logo">
        MediSlot
      </Link>

      <div className="nav-links">
        {!isLoggedIn ? (
          <Link to="/">Login</Link>
        ) : (
          <>
            {user.role === "doctor" ? (
              <Link to="/doctor">Doctor Panel</Link>
            ) : (
              <>
                <Link to="/book">Book Appointment</Link>
                <Link to="/my-appointments">
                  My Appointments
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="logout-btn"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
  