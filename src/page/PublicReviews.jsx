import React, { useEffect, useState } from "react";
import { base_url } from "../constant";

export default function PublicReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`${base_url}/reviews`);
        const data = await res.json();
        if (mounted) setReviews(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => (mounted = false);
  }, []);

  if (loading) return <div className="container my-4">Loading reviews...</div>;
  if (!reviews.length)
    return <div className="container my-4">No reviews yet.</div>;

  return (
    <div className="container my-4">
      <h3>REVIEWS :</h3>

      <div className="row">
        {reviews.map((r) => (
          <div key={r.id} className="col-md-6 mb-3">
            <div className="card h-100">
              <div className="card-body">
                <h5 className="card-title">{r.name} </h5>
                <h6 className="text-warning">
                  {"★".repeat(r.starRating) + "☆".repeat(5 - r.starRating)}
                </h6>
                {/* <h5 className="card-title"><small className="text-muted">({r.contact})</small></h5> */}

                <p className="card-text">{r.comment}</p>
                <p className="card-text">
                  <small className="text-muted">
                    Posted on{" "}
                    {new Date(r.createdAt).toLocaleDateString("en-GB")}
                  </small>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
