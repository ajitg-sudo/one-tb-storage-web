// src/page/UpdateForm.jsx
import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Toast, ToastContainer } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import { base_url } from "../constant";
import { useAuth } from "../context/authContext";

export default function UpdateForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authFetch, logout } = useAuth() || {};
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    date: new Date().toISOString().split("T")[0],
    category: "",
    pdf: null, // local File object when user chooses new file
  });

  const [currentFileName, setCurrentFileName] = useState(""); // shows existing filename from server
  const [categories, setCategories] = useState([]);
  const [catsLoading, setCatsLoading] = useState(false);
  const [catsError, setCatsError] = useState(null);

  const [loading, setLoading] = useState(true); // initial fetch
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState({ show: false, message: "", bg: "" });

  // helper fetcher (use authFetch if present)
  const getFetcher = () => (typeof authFetch === "function" ? authFetch : (url, opts = {}) => fetch(url, opts));

  // load categories
  useEffect(() => {
    let cancelled = false;
    const loadCats = async () => {
      setCatsLoading(true);
      try {
        const fetcher = getFetcher();
        const res = await fetcher(`${base_url}/category/all`);
        if (res.status === 401) {
          if (typeof logout === "function") logout();
          return;
        }
        if (!res.ok) {
          const body = await res.json().catch(() => ({ message: "Failed to load categories" }));
          setCatsError(body.message || "Failed to load categories");
          return;
        }
        const payload = await res.json();
        const list = Array.isArray(payload.categories) ? payload.categories : Array.isArray(payload) ? payload : (payload.categories || []);
        if (!cancelled) setCategories(list);
      } catch (err) {
        console.error("load categories error:", err);
        if (!cancelled) setCatsError("Network error");
      } finally {
        if (!cancelled) setCatsLoading(false);
      }
    };
    loadCats();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // load existing form record
  useEffect(() => {
    let cancelled = false;

    const loadForm = async () => {
      setLoading(true);
      setError(null);
      try {
        const fetcher = getFetcher();
        const res = await fetcher(`${base_url}/form/${id}`);
        if (res.status === 401) {
          if (typeof logout === "function") logout();
          return;
        }
        if (!res.ok) {
          const body = await res.json().catch(() => ({ message: "Failed to load form" }));
          setError(body.message || "Failed to load form");
          return;
        }
        const payload = await res.json();
        if (cancelled) return;

        // expected payload: form object with fields: id, name, date, category, pdf, filename/originalName...
        setFormData({
          name: payload.name || "",
          date: payload.date ? payload.date.split("T")[0] : (new Date().toISOString().split("T")[0]),
          category: payload.category || "",
          pdf: null,
        });
        setCurrentFileName(payload.filename || payload.originalName || payload.pdf || "");
      } catch (err) {
        console.error("load form error:", err);
        if (!cancelled) setError("Network error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadForm();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const validateFile = (file) => {
    if (!file) return true;
    const allowedExtensions = ["zip", "pdf", "jpg", "jpeg", "png", "doc", "docx"];
    const ext = file.name.split(".").pop().toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      setToast({
        show: true,
        message: `Unsupported file type .${ext}. Allowed: ${allowedExtensions.join(", ")}`,
        bg: "danger",
      });
      return false;
    }
    return true;
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      const file = files[0];
      if (!validateFile(file)) {
        // clear file input
        setFormData((p) => ({ ...p, pdf: null }));
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }
      setFormData((p) => ({ ...p, pdf: file }));
    } else {
      setFormData((p) => ({ ...p, [name]: value }));
    }
  };

  const handleDownloadCurrent = async () => {
    try {
      const fetcher = getFetcher();
      const res = await fetcher(`${base_url}/form/${id}/download`);
      if (res.status === 401) {
        if (typeof logout === "function") logout();
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({ message: "Download failed" }));
        throw new Error(body.message || "Download failed");
      }
      const disposition = res.headers.get("content-disposition");
      const headerFilename = disposition ? (() => {
        const m = disposition.match(/filename\*=\s*UTF-8''([^;]+)/i);
        if (m && m[1]) return decodeURIComponent(m[1]);
        const m2 = disposition.match(/filename=["']?([^"';]+)/i);
        return m2 && m2[1] ? m2[1].replace(/(^"|"$)/g, "") : null;
      })() : null;

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = headerFilename || currentFileName || `form-${id}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error("download error:", err);
      setToast({ show: true, message: err.message || "Download failed", bg: "danger" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setToast({ show: false, message: "", bg: "" });

    // basic validation
    if (!formData.name || formData.name.trim() === "") {
      setToast({ show: true, message: "Name is required", bg: "danger" });
      setSubmitting(false);
      return;
    }

    if (formData.pdf && !validateFile(formData.pdf)) {
      setSubmitting(false);
      return;
    }

    try {
      const fd = new FormData();
      fd.append("name", formData.name);
      fd.append("date", formData.date);
      // append category only when non-empty
      if (formData.category !== undefined && formData.category !== "") {
        fd.append("category", formData.category);
      } else {
        // if you want to explicitly clear category on empty, you can append category = ''
        // fd.append('category', '');
      }

      // only append file if user chose a new file
      if (formData.pdf) fd.append("pdf", formData.pdf);

      const fetcher = getFetcher();
      const res = await fetcher(`${base_url}/form/${id}`, {
        method: "PUT",
        body: fd, // do NOT set Content-Type header — browser will set multipart boundary
      });

      if (res.status === 401) {
        if (typeof logout === "function") logout();
        return;
      }

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ show: true, message: payload.message || "Update failed", bg: "danger" });
        setSubmitting(false);
        return;
      }

      setToast({ show: true, message: "Form updated successfully", bg: "success" });
      // go back to list or refresh — here navigate back to admin list after short delay
      setTimeout(() => {
        navigate("/admin/dashboard");
      }, 900);
    } catch (err) {
      console.error("update error:", err);
      setToast({ show: true, message: "Network or server error", bg: "danger" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border" />
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-7">
          <div className="card shadow">
            <div className="card-body">
              <div className="d-flex justify-content-between mb-3">
                <h5 className="mb-0">Update Form</h5>
                <Link to="/admin/dashboard" className="btn btn-sm btn-outline-secondary">Back</Link>
              </div>

              {error && <div className="alert alert-danger">{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Name*</label>
                  <input
                    name="name"
                    id="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="form-control"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Category</label>
                  {catsLoading ? (
                    <div className="form-control">Loading categories...</div>
                  ) : catsError ? (
                    <div className="alert alert-warning p-2">{catsError}</div>
                  ) : (
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="form-select"
                    >
                      <option value="">-- Select category --</option>
                      {categories.map((c) => {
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
                  <label className="form-label">File (choose to replace current)</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    name="pdf"
                    onChange={handleChange}
                    className="form-control"
                    accept=".zip,.pdf,.jpg,.jpeg,.png,.doc,.docx"
                  />
                  <div className="small text-muted mt-1">
                    Current file: {currentFileName || "—"}
                    {currentFileName && (
                      <button
                        type="button"
                        className="btn btn-link btn-sm ms-2 p-0"
                        onClick={handleDownloadCurrent}
                      >
                        Download
                      </button>
                    )}
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    name="date"
                    className="form-control"
                    value={formData.date}
                    onChange={handleChange}
                  />
                </div>

                <div className="d-grid gap-2">
                  <button className="btn btn-primary" type="submit" disabled={submitting}>
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" /> Updating...
                      </>
                    ) : (
                      "Update Form"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Toast */}
          <ToastContainer className="toast-top-center p-3">
            <Toast
              onClose={() => setToast({ ...toast, show: false })}
              show={toast.show}
              autohide
              delay={3000}
              bg={toast.bg}
            >
              <Toast.Body className="text-white">{toast.message}</Toast.Body>
            </Toast>
          </ToastContainer>
        </div>
      </div>
    </div>
  );
}
