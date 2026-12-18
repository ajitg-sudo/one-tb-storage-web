import React, { useEffect, useState } from "react";
import { base_url } from "../constant";
import { useAuth } from "../context/authContext";

export default function CategoryButtons() {
  const { authFetch, logout } = useAuth();

  const [categories, setCategories] = useState([]);
  const [forms, setForms] = useState([]);

  const [catsLoading, setCatsLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState(null);

  const getFetcher = () => {
    if (typeof authFetch === "function") return authFetch;
    return (url, opts = {}) => fetch(url, opts);
  };

  // 🔹 Fetch all categories
  const fetchCategories = async () => {
    setCatsLoading(true);
    setError(null);
    try {
      const fetcher = getFetcher();
      const res = await fetcher(`${base_url}/category/all`);

      if (res.status === 401) {
        logout?.();
        return;
      }

      if (!res.ok) {
        throw new Error("Failed to load categories");
      }

      const data = await res.json();
      const list = Array.isArray(data.categories)
        ? data.categories
        : Array.isArray(data)
        ? data
        : [];

      setCategories(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setCatsLoading(false);
    }
  };

  // 🔹 Fetch forms by category (ON BUTTON CLICK)
  const fetchFormsByCategory = async (categoryName) => {
    setDataLoading(true);
    setError(null);
    try {
      const fetcher = getFetcher();
      const res = await fetcher(
        `${base_url}/form/filter?category=${encodeURIComponent(categoryName)}`
      );

      if (res.status === 401) {
        logout?.();
        return;
      }

      if (!res.ok) {
        throw new Error("Failed to fetch forms");
      }

      const data = await res.json();
      setForms(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <div className="container mt-4">
      <h4 className="mb-3 text-center">Categories</h4>

      {/* 🔘 Category Buttons */}
      {catsLoading ? (
        <div className="text-center">Loading categories...</div>
      ) : (
        <div className="d-flex flex-wrap gap-2 justify-content-center mb-4">
          {categories.map((cat) => (
            <button
              key={cat.id || cat.name}
              className="btn btn-outline-primary"
              onClick={() => fetchFormsByCategory(cat.name)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {/* 📋 Forms List */}
      <div className="card">
        <div className="card-body">
          <h5>Forms</h5>

          {dataLoading && <div>Loading forms...</div>}

          {!dataLoading && forms.length === 0 && (
            <div className="text-muted">No forms found</div>
          )}

          <ul className="list-group list-group-flush">
            {forms.map((f) => (
              <li key={f.id || f.formId} className="list-group-item">
                <strong>{f.name}</strong>
                <div className="small text-muted">
                  Date:{" "}
                  {f.date
                    ? new Date(f.date).toLocaleDateString("en-GB")
                    : "-"}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
