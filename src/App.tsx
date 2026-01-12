import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ToastContainer from "./components/toast/ToastContainer.js";
import { useEffect } from "react";

import AppLayout from "./layout/AppLayout.jsx";
import { ScrollToTop } from "./components/common/ScrollToTop";
import { useDispatch } from "react-redux";
import { loadPermissions, logout } from "./store/permissionSlice";
import AuthSync from "./config/authSync.jsx";
// Public Pages
import UserLogin from "./pages/UserLogin";
import ForgetPassword from "./pages/ForgetPassword/forgetPassword";
import NotFound from "./pages/OtherPage/NotFound";
import AccessDenied from "./pages/OtherPage/AccessDenied.jsx";

// Dashboard
import Home from "./pages/Dashboard/Home";
import BookingPage from "./pages/Booking/BookingPage";
import UpdatePassword from "./pages/updatePassword.jsx";

export default function App() {

  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(loadPermissions());
  }, []);

  return (
    <>
      <ToastContainer />
      <Router>
        <AuthSync />
        <ScrollToTop />
        <Routes>
          {/* PUBLIC ROUTES */}
          <Route path="/" element={<UserLogin />} />
          <Route path="/forgetpassword" element={<ForgetPassword />} />

          {/* PROTECTED LAYOUT */}
          <Route element={<AppLayout />}>

            {/* DASHBOARD */}
            <Route
              path="/dashboard"
              element={<Home />}
            />

            {/* BOOKING */}
            <Route
              path="/booking"
              element={<BookingPage />}
            />

            {/* SECURITY */}
            <Route
              path="/updatePassword"
              element={<UpdatePassword />}
            />

          </Route>

          {/* Access Denied Page */}
          <Route path="/access-denied" element={<AccessDenied />} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </>
  );
}
