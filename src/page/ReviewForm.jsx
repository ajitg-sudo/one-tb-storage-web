import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { base_url } from "../constant";

export default function ReviewForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    contact: "",
    starRating: 5,
    comment: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function onChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // basic client validation
    if (!form.name || !form.contact || form.comment.trim() === "") {
      setError("Name, contact and comment are required.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${base_url}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          contact: form.contact,
          starRating: Number(form.starRating),
          comment: form.comment
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || (data.errors && data.errors.join(", ")) || "Submit failed");
        setLoading(false);
        return;
      }

      // success — redirect or show message
      navigate("/success");
    } catch (err) {
      console.error(err);
      setError("Network error");
      setLoading(false);
    }
  }

  return (
    <div className="container my-4">
      <h3>Submit Your Review</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="form-label">Name:</label>
          <input required name="name" value={form.name} onChange={onChange} className="form-control" />
        </div>

        <div className="mb-3">
          <label className="form-label">Contact:</label>
          <input required name="contact" value={form.contact} onChange={onChange} className="form-control" />
        </div>

        <div className="mb-3">
  <label className="form-label">Rating :</label>
  
  <select
    name="starRating"
    value={form.starRating}
    onChange={onChange}
    className="form-select"
  >
    {[5, 4, 3, 2, 1, 0].map(n => (
      <option key={n} value={n}>
        {"★".repeat(n) + "☆".repeat(5 - n)} ({n})
      </option>
    ))}
  </select>
</div>


        <div className="mb-3">
          <label className="form-label">Comment:</label>
          <textarea required name="comment" value={form.comment} onChange={onChange} rows={4} className="form-control" />
        </div>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Review"}
        </button>
      </form>
    </div>
  );
}
