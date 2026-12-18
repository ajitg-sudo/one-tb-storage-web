import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { ProtectedRoute } from "./context/authContext";

// Pages
import Form from "./page/Form";
import Login from "./page/Login";
import AdminDashboard from "./page/AdminDashboard";
import HomePage from "./page/HomePage";

// Layout components
import Navbar from "./component/Navbar";
import Footer from "./component/Footer";
import Header from "./page/Header";
import Redevelopment from "./page/Redevelopment";
import UpdateForm from "./page/UpdateForm";
import Abc from "./page/Abc";
import AdminReviews from "./page/AdminReviews";
import PublicReviews from "./page/PublicReviews";
import ReviewForm from "./page/ReviewForm";
import ReviewPage from "./page/ReviewPage";
import AdminHomePage from "./page/AdminHomePage";
import CategoryForm from "./page/CategoryForm";
import CategoryButtons from "./page/CategoryButtons";

export default function App() {
  const location = useLocation();

  // Optional: Hide Navbar and Footer on login page
  const hideLayoutOn = ["/admin/login"];
  const shouldShowLayout = !hideLayoutOn.includes(location.pathname);

  return (
    <div className="app-layout d-flex flex-column min-vh-100">
     
      {/* {shouldShowLayout && <Navbar />} */}

      {/* Main Content */}
      <div className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Redevelopment />} />
          <Route path="/categories" element={<CategoryButtons/>}/>
          <Route
            path="/admin/home"
            element={
              <ProtectedRoute requireAdmin>
                <AdminHomePage />
              </ProtectedRoute>
            }
          />

          <Route
          path="/admin/category"
          element={
            <ProtectedRoute requireAdmin>
              <CategoryForm/>
            </ProtectedRoute>
          }
          />

          <Route
            path="/admin/form"
            element={
              <ProtectedRoute requireAdmin>
                <Form />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/form/:id"
            element={
              <ProtectedRoute requireAdmin>
                <UpdateForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requireAdmin>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/reviews"
            element={
              <ProtectedRoute requireAdmin>
                <AdminReviews />
              </ProtectedRoute>
            }
          />

          <Route
            path="/success"
            element={
              <div className="container mt-5">
                <h3>✅ Submitted successfully!</h3>
              </div>
            }
          />
          <Route path="/admin/login" element={<Login />} />

          <Route path="/redevelopment" element={<Redevelopment />} />

          <Route path="/abc" element={<Abc />} />

          <Route path="/review-page" element={<ReviewPage/>}/>
          <Route path="/reviews" element={<PublicReviews />} />
          <Route path="/leave-review" element={<ReviewForm />} />

          <Route
            path="/unauthorized"
            element={
              <div className="container mt-5">
                <h3> Unauthorized Access</h3>
              </div>
            }
          />
        </Routes>
      </div>

      {/* Footer */}
      {shouldShowLayout && <Footer />}
    </div>
  );
}
