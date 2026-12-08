
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

const API = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    if (!API) {
      setMessage("API URL is missing. Check your frontend .env file.");
      return;
    }

    if (isRegister && !/^[0-9]{10}$/.test(phone)) {
      setMessage("Please enter a valid 10-digit phone number.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";

      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isRegister
            ? { name, email, password, phone }
            : { email, password }
        )
      });

      const text = await response.text();
      let data;

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error("Invalid server response. Check your backend.");
      }

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      if (isRegister) {
        setMessage("Account created successfully. Please sign in.");
        setIsRegister(false);
        setPassword("");
      } else {
      login(data.user, data.token);

if (data.user.role === "admin") {
  navigate("/admin");
} else if (data.user.role === "doctor") {
  navigate("/doctor");
} else {
  navigate("/book");
}
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-layout">

        <section className="auth-visual">
          <div className="visual-brand">
            <div className="brand-icon">M+</div>
            <span>MediSlot</span>
          </div>

          <div className="visual-content">
            <span className="visual-tag">YOUR HEALTH, OUR PRIORITY</span>

            <h1>
              Healthcare made
              <br />
              <span>simple & accessible.</span>
            </h1>

            <p>
              Book appointments with trusted doctors, manage your visits
              and take control of your healthcare journey — all in one place.
            </p>

            <div className="visual-features">
              <div>
                <span className="feature-icon">✓</span>
                Easy appointment booking
              </div>
              <div>
                <span className="feature-icon">✓</span>
                Manage your appointments
              </div>
              <div>
                <span className="feature-icon">✓</span>
                Convenient video consultations
              </div>
            </div>
          </div>

          <div className="visual-footer">
            Your care journey starts here.
          </div>
        </section>

        <section className="auth-form-section">
          <div className="auth-form-card">
            <div className="mobile-brand">
              <div className="brand-icon">M+</div>
              <span>MediSlot</span>
            </div>

            <div className="form-heading">
              <span className="form-eyebrow">
                {isRegister ? "JOIN MEDISLOT" : "WELCOME BACK"}
              </span>

              <h2>
                {isRegister ? "Create your account" : "Sign in to MediSlot"}
              </h2>

              <p>
                {isRegister
                  ? "Enter your details to get started."
                  : "Enter your credentials to access your account."}
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {isRegister && (
                <>
                  <label>Full name</label>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />

                  <label>Phone number</label>
                  <input
                    type="tel"
                    placeholder="Enter 10-digit phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    maxLength={10}
                    required
                  />
                </>
              )}

              <label>Email address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />

              {message && (
                <div className="auth-message" role="alert">
                  {message}
                </div>
              )}

              <button
                className="auth-submit"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : isRegister
                    ? "Create account"
                    : "Sign in"}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="auth-switch">
              {isRegister
                ? "Already have an account?"
                : "Don't have an account?"}

              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setMessage("");
                }}
              >
                {isRegister ? "Sign in" : "Create account"}
              </button>
            </div>

            <p className="auth-security">
              <span>▣</span> Your information is securely protected.
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}
