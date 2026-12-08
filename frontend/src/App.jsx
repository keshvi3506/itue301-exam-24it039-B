
import { lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage";
import AdminDashboard from "./pages/AdminDashboard";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";

const DoctorPanel = lazy(() => import("./pages/DoctorPanel"));

export default function App() {
  const location = useLocation();

  return (
    <>
      {/* Hide Navbar on Login Page */}
      {location.pathname !== "/" && <NavBar />}

      <Routes>
        <Route path="/" element={<LoginPage />} />

        <Route
          path="/book"
          element={
            <ProtectedRoute role="patient">
              <BookAppointmentPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-appointments"
          element={
            <ProtectedRoute role="patient">
              <MyAppointmentsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/doctor"
          element={
            <ProtectedRoute role="doctor">
              <Suspense fallback={<div>Loading Doctor Panel...</div>}>
                <DoctorPanel />
              </Suspense>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<LoginPage />} />
      </Routes>
    </>
  );
}
