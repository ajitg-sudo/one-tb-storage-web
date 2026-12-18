// src/page/Form.jsx
import React, { useState, useRef, useEffect } from "react";
import { Toast, ToastContainer } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import { base_url } from "../constant";
import { useAuth } from "../context/authContext";
import { Link } from "react-router-dom";

function Form() {
  const { authFetch, logout } = useAuth() || {}; // use authFetch if provided
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    pdf: null,
    date: new Date().toISOString().split("T")[0],
    category: "", // selected category (we store category name as string)
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState({ show: false, message: "", bg: "" });

  // categories state
  const [categories, setCategories] = useState([]);
  const [catsLoading, setCatsLoading] = useState(false);
  const [catsError, setCatsError] = useState(null);

  const allowedExtensions = ["zip", "pdf", "jpg", "jpeg", "png", "doc", "docx"];

  const validateFile = (file) => {
    if (!file) return true;
    const ext = file.name.split(".").pop().toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      setError(
        `Unsupported file type .${ext}. Allowed: ${allowedExtensions.join(", ")}`
      );
      return false;
    }
    return true;
  };

  // Helper fetcher that uses authFetch if available, otherwise fallback to window.fetch
  const getFetcher = () => {
    if (typeof authFetch === "function") return authFetch;
    // fallback wrapper to retain same call signature (url, opts)
    return (url, opts = {}) => fetch(url, opts);
  };

  // Fetch categories for dropdown on mount
  useEffect(() => {
    let cancelled = false;
    const fetcher = getFetcher();

    async function loadCategories() {
      setCatsLoading(true);
      setCatsError(null);
      try {
        const res = await fetcher(`${base_url}/category/all`, { method: "GET" });
        if (res.status === 401 && typeof logout === "function") {
          // token expired / unauthorized
          logout();
          return;
        }
        const data = await res.json();
        if (!cancelled) {
          // Expecting an array like [{ id, name }, ...]
          setCategories(Array.isArray(data.categories) ? data.categories : data);
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
        if (!cancelled) setCatsError("Failed to load categories");
      } finally {
        if (!cancelled) setCatsLoading(false);
      }
    }

    loadCategories();
    return () => {
      cancelled = true;
    };
  }, [authFetch, logout]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (formData.pdf && !validateFile(formData.pdf)) {
      setIsLoading(false);
      return;
    }

    const data = new FormData();
    data.append("name", formData.name);
    if (formData.pdf) data.append("pdf", formData.pdf);
    data.append("date", formData.date);

    // append category (name) only if selected (empty string => omitted)
    if (formData.category && formData.category !== "") {
      data.append("category", formData.category);
    }

    try {
      const fetcher = getFetcher();
      const response = await fetcher(`${base_url}/form/`, {
        method: "POST",
        body: data,
      });

      if (response.status === 401 && typeof logout === "function") {
        logout();
        return;
      }

      const result = await response.json();

      if (response.ok) {
        setToast({
          show: true,
          message: "✅ Form submitted successfully!",
          bg: "success",
        });

        // Reset form (keep today's date)
        setFormData({
          name: "",
          pdf: null,
          date: new Date().toISOString().split("T")[0],
          category: "",
        });

        if (fileInputRef.current) fileInputRef.current.value = "";
      } else {
        setToast({
          show: true,
          message: result.message || "Error submitting form",
          bg: "danger",
        });
      }
    } catch (error) {
      console.error("Error:", error);
      setToast({
        show: true,
        message: "Network error occurred",
        bg: "danger",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      const file = files[0];
      if (file && !validateFile(file)) {
        setFormData((prev) => ({ ...prev, [name]: null }));
        return;
      }
      setFormData((prev) => ({ ...prev, [name]: file }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow">
            <div className="card-body position-relative">
              {/* Top Controls: Logout + Dashboard */}
              <div className="d-flex justify-content-center align-items-end mb-3 gap-3">
                {typeof logout === "function" && (
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => {
                      if (window.confirm("Logout now?")) logout();
                    }}
                  >
                    Logout
                  </button>
                )}
                <Link className="btn btn-sm btn-primary" to="/admin/dashboard">
                  DASHBOARD
                </Link>
              </div>

              {/* Error Message */}
              {error && <div className="alert alert-danger">{error}</div>}

              {/* Form */}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">
                    Name* :
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="category" className="form-label">
                    Category :
                  </label>

                  {catsLoading ? (
                    <div className="form-control">Loading categories...</div>
                  ) : catsError ? (
                    <div className="alert alert-warning">{catsError}</div>
                  ) : (
                    <select
                      id="category"
                      name="category"
                      className="form-select"
                      value={formData.category}
                      onChange={handleChange}
                      required
                    >
                      <option value="">-- Select category --</option>
                      {categories.map((c) => {
                        // category object may be { id, name } or just name strings depending on API
                        const val = c.name !== undefined ? c.name : String(c);
                        const key = c.id !== undefined ? c.id : val;
                        return (
                          <option key={key} value={val}>
                            {val}
                          </option>
                        );
                      })}
                    </select>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="pdf" className="form-label">
                    File Upload* :
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="form-control"
                    id="pdf"
                    name="pdf"
                    onChange={handleChange}
                    accept=".zip,.pdf,.jpg,.jpeg,.png,.doc,.docx"
                    required
                  />
                  <small className="text-muted">
                    Supported: ZIP, PDF, Images, Documents
                  </small>
                </div>

                <div className="mb-3">
                  <label htmlFor="date" className="form-label">
                    Date :
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    id="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                  />
                </div>

                <div className="d-grid gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isLoading || !formData.name}
                  >
                    {isLoading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Submitting...
                      </>
                    ) : (
                      "SUBMIT"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Loader Overlay */}
      {isLoading && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
          style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1000 }}
        >
          <div
            className="spinner-border text-light"
            role="status"
            style={{ width: "3rem", height: "3rem" }}
          >
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}

      {/* Toast Messages */}
      <ToastContainer className="toast-top-center p-3">
        <Toast
          onClose={() => setToast({ ...toast, show: false })}
          show={toast.show}
          delay={3000}
          autohide
          bg={toast.bg}
        >
          <Toast.Body className="text-white">{toast.message}</Toast.Body>
        </Toast>
      </ToastContainer>
    </div>
  );
}

export default Form;
