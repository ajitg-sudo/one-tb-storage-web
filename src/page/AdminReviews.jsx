import React, { useEffect, useState } from "react";
import { useAuth } from "../context/authContext";
import { base_url } from "../constant";
import { Link } from "react-router-dom";

export default function AdminReviews() {
  const { authFetch } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [onlyPending, setOnlyPending] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({});

  // load admin reviews
  async function load() {
    setLoading(true);
    setError(null);
    try {
      const q = onlyPending ? "?onlyPending=true" : "";
      const res = await authFetch(`${base_url}/admin/reviews${q}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to load reviews");
      }
      const data = await res.json();
      setReviews(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlyPending]);

  // approve/unapprove/delete handlers
  async function approve(id) {
    if (!window.confirm("Approve this review and make it public?")) return;
    try {
      const res = await authFetch(`${base_url}/admin/reviews/${id}/approve`, {
        method: "POST",
      });
      if (!res.ok)
        throw new Error((await res.json()).message || "Approve failed");
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  async function unapprove(id) {
    if (!window.confirm("Hide this review from public?")) return;
    try {
      const res = await authFetch(`${base_url}/admin/reviews/${id}/unapprove`, {
        method: "POST",
      });
      if (!res.ok)
        throw new Error((await res.json()).message || "Unapprove failed");
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this review permanently?")) return;
    try {
      const res = await authFetch(`${base_url}/admin/reviews/${id}`, {
        method: "DELETE",
      });
      if (!res.ok)
        throw new Error((await res.json()).message || "Delete failed");
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  function startEdit(r) {
    setEditingId(r.id);
    setEditValues({
      name: r.name,
      contact: r.contact,
      starRating: r.starRating,
      comment: r.comment,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setEditValues({});
  }

  async function saveEdit(id) {
    try {
      const res = await authFetch(`${base_url}/admin/reviews/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editValues),
      });
      if (!res.ok)
        throw new Error((await res.json()).message || "Update failed");
      cancelEdit();
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="container my-4">
      <h3>REVIEWS</h3>

      <div className="d-flex align-items-center mb-3 gap-2">
        <div className="form-check me-3">
          <input
            id="pendingOnly"
            className="form-check-input"
            type="checkbox"
            checked={onlyPending}
            onChange={() => setOnlyPending((v) => !v)}
          />
          <label className="form-check-label" htmlFor="pendingOnly">
            Show only pending
          </label>
        </div>
        <button className="btn btn-sm btn-secondary" onClick={load}>
          Refresh
        </button>
        <Link className="btn btn-sm btn-primary" to={"/admin/home"}>
          Go Back
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Contact</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Approved</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>
                    {editingId === r.id ? (
                      <input
                        className="form-control form-control-sm"
                        value={editValues.name}
                        onChange={(e) =>
                          setEditValues((ev) => ({
                            ...ev,
                            name: e.target.value,
                          }))
                        }
                      />
                    ) : (
                      r.name
                    )}
                  </td>
                  <td>
                    {editingId === r.id ? (
                      <input
                        className="form-control form-control-sm"
                        value={editValues.contact}
                        onChange={(e) =>
                          setEditValues((ev) => ({
                            ...ev,
                            contact: e.target.value,
                          }))
                        }
                      />
                    ) : (
                      r.contact
                    )}
                  </td>
                  <td style={{ width: 120 }}>
                    {editingId === r.id ? (
                      <select
                        className="form-select form-select-sm"
                        value={editValues.starRating}
                        onChange={(e) =>
                          setEditValues((ev) => ({
                            ...ev,
                            starRating: Number(e.target.value),
                          }))
                        }
                      >
                        {[5, 4, 3, 2, 1, 0].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-warning">
                        {"★".repeat(r.starRating) +
                          "☆".repeat(5 - r.starRating)}
                      </span>
                    )}
                  </td>
                  <td style={{ maxWidth: 300 }}>
                    {editingId === r.id ? (
                      <textarea
                        className="form-control form-control-sm"
                        rows={2}
                        value={editValues.comment}
                        onChange={(e) =>
                          setEditValues((ev) => ({
                            ...ev,
                            comment: e.target.value,
                          }))
                        }
                      />
                    ) : (
                      <div style={{ whiteSpace: "pre-wrap" }}>{r.comment}</div>
                    )}
                  </td>
                  <td>
                    {r.isApproved ? (
                      <span className="badge bg-success">Approved</span>
                    ) : (
                      <span className="badge bg-secondary">Pending</span>
                    )}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {editingId === r.id ? (
                      <>
                        <button
                          className="btn btn-sm btn-success me-1"
                          onClick={() => saveEdit(r.id)}
                        >
                          Save
                        </button>
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        {!r.isApproved ? (
                          <button
                            className="btn btn-sm btn-primary me-1"
                            onClick={() => approve(r.id)}
                          >
                            Approve
                          </button>
                        ) : (
                          <button
                            className="btn btn-sm btn-warning me-1"
                            onClick={() => unapprove(r.id)}
                          >
                            Unapprove
                          </button>
                        )}
                        <button
                          className="btn btn-sm btn-outline-secondary me-1"
                          onClick={() => startEdit(r)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => remove(r.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {!reviews.length && (
                <tr>
                  <td colSpan="7" className="text-center">
                    No reviews found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
