import React, { useEffect, useState, useRef } from "react";
import { useAuth } from "../context/authContext";
import { base_url } from "../constant";
import { Link, useNavigate } from "react-router-dom";

function parseFilenameFromContentDisposition(headerValue) {
  if (!headerValue) return null;
  const fnStar = headerValue.match(/filename\*\s*=\s*UTF-8''([^;]+)/i);
  if (fnStar && fnStar[1]) {
    try {
      return decodeURIComponent(fnStar[1].replace(/(^"|"$)/g, ""));
      // eslint-disable-next-line no-unused-vars
    } catch (e) {
      return fnStar[1].replace(/(^"|"$)/g, "");
    }
  }
  const fn =
    headerValue.match(/filename\s*=\s*"([^"]+)"/i) ||
    headerValue.match(/filename\s*=\s*([^;]+)/i);
  if (fn && fn[1]) {
    return fn[1].replace(/(^"|"$)/g, "");
  }
  return null;
}

// eslint-disable-next-line no-unused-vars
async function downloadFile(authFetch, id, fallbackFilename = "file") {
  const res = await authFetch(`${base_url}/form/${id}/download`);
  const contentType = res.headers.get("content-type") || "";
  if (!res.ok) {
    if (contentType.includes("application/json")) {
      const err = await res
        .json()
        .catch(() => ({ message: "Download failed" }));
      throw new Error(err.message || "Failed to download file");
    }
    throw new Error("Failed to download file");
  }
  const disposition = res.headers.get("content-disposition");
  const headerFilename = parseFilenameFromContentDisposition(disposition);
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = headerFilename || fallbackFilename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}

export default function AdminDashboard() {
  const { authFetch, logout } = useAuth();
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [categories, setCategories] = useState([]);
  const [catsLoading, setCatsLoading] = useState(false);
  const [catsError, setCatsError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");

  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [total, setTotal] = useState(0);

  // eslint-disable-next-line no-unused-vars
  const [downloadLoading, setDownloadLoading] = useState({});

  const [searchTerm, setSearchTerm] = useState("");
  const [dateOrder, setDateOrder] = useState("asc"); // 'asc' or 'desc'
  const [nameOrder, setNameOrder] = useState("asc");

  const searchDebounceRef = useRef(null);

  const navigate = useNavigate();

  const getFetcher = () => {
    if (typeof authFetch === "function") return authFetch;
    return (url, opts = {}) => fetch(url, opts);
  };

  const fetchSortedByDate = async ({
    pageToUse = 1,
    order = dateOrder,
  } = {}) => {
    setLoading(true);
    setError(null);
    try {
      const fetcher = getFetcher();
      const q = `${base_url}/form/sort/date?order=${encodeURIComponent(
        order
      )}&page=${pageToUse}&perPage=${perPage}`;
      const res = await fetcher(q, { method: "GET" });
      if (res.status === 401) {
        if (typeof logout === "function") logout();
        return;
      }
      if (!res.ok) {
        const err = await res
          .json()
          .catch(() => ({ message: "Failed to fetch sorted forms" }));
        setError(err.message || "Failed to fetch sorted forms");
        setForms([]);
        return;
      }
      const payload = await res.json();
      setForms(Array.isArray(payload.data) ? payload.data : []);
      setTotal(Number(payload.total || (payload.data || []).length || 0));
      setPages(
        Number(
          payload.pages ||
            Math.max(
              1,
              Math.ceil(
                (payload.total || (payload.data || []).length || 0) / perPage
              )
            )
        )
      );
      setPage(Number(payload.page || pageToUse));
    } catch (err) {
      console.error("fetchSortedByDate error:", err);
      setError("Network error");
      setForms([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSortedByName = async ({
    pageToUse = 1,
    order = nameOrder,
  } = {}) => {
    setLoading(true);
    setError(null);
    try {
      const fetcher = getFetcher();
      const q = `${base_url}/form/sort/name?order=${encodeURIComponent(
        order
      )}&page=${pageToUse}&perPage=${perPage}`;
      const res = await fetcher(q, { method: "GET" });
      if (res.status === 401) {
        if (typeof logout === "function") logout();
        return;
      }
      if (!res.ok) {
        const err = await res
          .json()
          .catch(() => ({ message: "Failed to fetch sorted forms" }));
        setError(err.message || "Failed to fetch sorted forms");
        setForms([]);
        return;
      }
      const payload = await res.json();
      setForms(Array.isArray(payload.data) ? payload.data : []);
      setTotal(Number(payload.total || (payload.data || []).length || 0));
      setPages(
        Number(
          payload.pages ||
            Math.max(
              1,
              Math.ceil(
                (payload.total || (payload.data || []).length || 0) / perPage
              )
            )
        )
      );
      setPage(Number(payload.page || pageToUse));
    } catch (err) {
      console.error("fetchSortedByName error:", err);
      setError("Network error");
      setForms([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    setCatsLoading(true);
    setCatsError(null);
    try {
      const fetcher = getFetcher();
      const res = await fetcher(`${base_url}/category/all`, { method: "GET" });
      if (res.status === 401) {
        if (typeof logout === "function") logout();
        return;
      }
      if (!res.ok) {
        const body = await res
          .json()
          .catch(() => ({ message: "Failed to load categories" }));
        setCatsError(body.message || "Failed to load categories");
        return;
      }
      const data = await res.json();
      const list = Array.isArray(data.categories)
        ? data.categories
        : Array.isArray(data)
        ? data
        : data.categories || [];
      setCategories(list);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
      setCatsError("Network error while loading categories");
    } finally {
      setCatsLoading(false);
    }
  };

  const fetchForms = async ({
    useFilter = false,
    pageToUse = 1,
    useSearch = false,
    searchQuery = "",
  } = {}) => {
    setLoading(true);
    setError(null);
    try {
      const fetcher = getFetcher();
      let url;
      if (useSearch && searchQuery && searchQuery.trim() !== "") {
        const q = encodeURIComponent(searchQuery.trim());
        url = `${base_url}/form/search?name=${q}&page=${pageToUse}&perPage=${perPage}`;
      } else if (useFilter && selectedCategory && selectedCategory !== "") {
        const qCat = encodeURIComponent(selectedCategory);
        url = `${base_url}/form/filter?category=${qCat}&page=${pageToUse}&perPage=${perPage}`;
      } else {
        url = `${base_url}/form/list?page=${pageToUse}&perPage=${perPage}`;
      }

      const res = await fetcher(url, { method: "GET" });
      if (res.status === 401) {
        if (typeof logout === "function") logout();
        return;
      }
      if (!res.ok) {
        const err = await res
          .json()
          .catch(() => ({ message: "Failed to fetch forms" }));
        setError(err.message || "Failed to fetch forms");
        setForms([]);
        return;
      }
      const payload = await res.json();
      if (payload && (payload.data || payload.total !== undefined)) {
        const rows = payload.data || [];
        setForms(Array.isArray(rows) ? rows : []);
        setTotal(Number(payload.total || rows.length || 0));
        setPages(
          Number(
            payload.pages ||
              Math.max(
                1,
                Math.ceil((payload.total || rows.length || 0) / perPage)
              )
          )
        );
        setPage(Number(payload.page || pageToUse));
      } else {
        const list = Array.isArray(payload) ? payload : payload.forms || [];
        setTotal(list.length);
        setPages(Math.max(1, Math.ceil(list.length / perPage)));
        const start = (pageToUse - 1) * perPage;
        const pageSlice = list.slice(start, start + perPage);
        setForms(pageSlice);
        setPage(pageToUse);
      }
    } catch (err) {
      console.error("fetchForms error:", err);
      setError("Network error");
      setForms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchForms({ useFilter: false, pageToUse: 1 });
  }, []);

  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      setPage(1);
      if (searchTerm && searchTerm.trim() !== "") {
        fetchForms({
          useSearch: true,
          searchQuery: searchTerm.trim(),
          pageToUse: 1,
        });
      } else if (selectedCategory && selectedCategory !== "") {
        fetchForms({ useFilter: true, pageToUse: 1 });
      } else {
        fetchForms({ useFilter: false, pageToUse: 1 });
      }
    }, 500);
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [searchTerm, perPage]);

  useEffect(() => {
    if (searchTerm && searchTerm.trim() !== "") return;
    setPage(1);
    if (selectedCategory && selectedCategory !== "") {
      fetchForms({ useFilter: true, pageToUse: 1 });
    } else {
      fetchForms({ useFilter: false, pageToUse: 1 });
    }
  }, [selectedCategory, perPage]);

  const applyFilter = async () => {
    setPage(1);
    if (searchTerm && searchTerm.trim() !== "") {
      await fetchForms({
        useSearch: true,
        searchQuery: searchTerm.trim(),
        pageToUse: 1,
      });
    } else {
      await fetchForms({ useFilter: true, pageToUse: 1 });
    }
  };

  const clearFilter = async () => {
    setSelectedCategory("");
    setPage(1);
    if (searchTerm && searchTerm.trim() !== "") {
      await fetchForms({
        useSearch: true,
        searchQuery: searchTerm.trim(),
        pageToUse: 1,
      });
    } else {
      await fetchForms({ useFilter: false, pageToUse: 1 });
    }
  };

  const goToPage = async (newPage) => {
    if (newPage < 1 || newPage > pages) return;
    setPage(newPage);
    if (searchTerm && searchTerm.trim() !== "") {
      await fetchForms({
        useSearch: true,
        searchQuery: searchTerm.trim(),
        pageToUse: newPage,
      });
    } else {
      await fetchForms({
        useFilter: !!(selectedCategory && selectedCategory !== ""),
        pageToUse: newPage,
      });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this form?")) return;
    try {
      const res = await authFetch(`${base_url}/form/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = await res
          .json()
          .catch(() => ({ message: "Delete failed" }));
        alert(err.message || "Delete failed");
        return;
      }
      setForms((prev) => prev.filter((f) => (f.id || f.formId) !== id));
      setTotal((t) => Math.max(0, t - 1));
    } catch (err) {
      console.error(err);
      alert("Network error");
    }
  };

  function isIOS() {
    if (typeof navigator === "undefined") return false;
    return /iP(hone|od|ad)/i.test(navigator.userAgent);
  }

  async function downloadFileWithIOS(
    authFetchArg,
    id,
    fallbackFilename = "file"
  ) {
    const res = await authFetchArg(`${base_url}/form/${id}/download`);
    const contentType = res.headers.get("content-type") || "";
    if (!res.ok) {
      if (contentType.includes("application/json")) {
        const err = await res
          .json()
          .catch(() => ({ message: "Download failed" }));
        throw new Error(err.message || "Failed to download file");
      }
      throw new Error("Failed to download file");
    }
    const disposition = res.headers.get("content-disposition");
    const headerFilename = parseFilenameFromContentDisposition(disposition);
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    if (isIOS()) {
      window.open(url, "_blank");
      setTimeout(() => window.URL.revokeObjectURL(url), 2000);
      return;
    }
    const a = document.createElement("a");
    a.href = url;
    a.download = headerFilename || fallbackFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => window.URL.revokeObjectURL(url), 1500);
  }

  // eslint-disable-next-line no-unused-vars
  const handleDownload = async (form) => {
    const id = form.id || form.formId;
    setDownloadLoading((prev) => ({ ...prev, [id]: true }));
    try {
      let fallback =
        form.originalName || form.filename || `form-${form.id || form.formId}`;
      if (
        !/\.[a-z0-9]{1,6}$/i.test(fallback) &&
        form.pdf &&
        /\.[a-z0-9]{1,6}$/i.test(form.pdf)
      ) {
        const ext = form.pdf.split(".").pop();
        fallback = `${fallback}.${ext}`;
      }
      await downloadFileWithIOS(authFetch, id, fallback);
    } catch (err) {
      console.error(err);
      alert(err.message || "Download failed");
    } finally {
      setDownloadLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  return (
    <div className="container mt-4">
      <style>{`
        .file-name { max-width: 160px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .card-actions .btn { min-width: 120px; }
        @media (max-width: 575.98px) {
          .card-actions .btn { width: 100%; }
          .card-actions .btn + .btn { margin-top: .5rem; }
        }
      `}</style>

      <div className="d-flex justify-content-end align-items-center mb-3 gap-2">
       
        {typeof logout === "function" && (
          <button
            className="btn btn-outline-danger"
            onClick={() => {
              if (window.confirm("Logout now?")) logout();
            }}
          >
            Logout
          </button>
        )}
      </div>

      <h4 className="mb-1 text-center">ADMIN DASHBOARD</h4>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <small className="text-muted">
            Total: {total} — Page: {page}/{pages}
          </small>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            className="btn btn-secondary me-2"
            onClick={() =>
              fetchForms({
                useFilter: !!(selectedCategory && selectedCategory !== ""),
                pageToUse: page,
              })
            }
          >
            Refresh
          </button>

          <Link className="btn btn-primary me-2" to={"/admin/category"}>
            CATEGORIES
          </Link>

          <Link className="btn btn-primary me-2" to={"/admin/form"}>
            FORM
          </Link>
        </div>
      </div>

      <div className="card mb-3">
        <div className="card-body d-flex flex-wrap gap-2 align-items-center">
          <div style={{ minWidth: 260 }}>
            <label className="form-label mb-1">Search by Name</label>
            <div className="d-flex">
              <input
                type="search"
                className="form-control"
                placeholder="Search by Name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button
                className="btn btn-primary ms-2"
                onClick={() => {
                  setPage(1);
                  if (searchTerm && searchTerm.trim() !== "") {
                    fetchForms({
                      useSearch: true,
                      searchQuery: searchTerm.trim(),
                      pageToUse: 1,
                    });
                  } else if (selectedCategory && selectedCategory !== "") {
                    fetchForms({ useFilter: true, pageToUse: 1 });
                  } else {
                    fetchForms({ useFilter: false, pageToUse: 1 });
                  }
                }}
              >
                Search
              </button>
              <button
                className="btn btn-outline-secondary ms-2"
                onClick={() => {
                  setSearchTerm("");
                  fetchForms({
                    useFilter: !!(selectedCategory && selectedCategory !== ""),
                    pageToUse: 1,
                  });
                }}
                disabled={!searchTerm}
              >
                Clear
              </button>
            </div>
          </div>

          <div style={{ minWidth: 220 }}>
            <label className="form-label mb-1">Filter by Category</label>
            {catsLoading ? (
              <div className="form-control">Loading categories...</div>
            ) : catsError ? (
              <div className="alert alert-warning p-2">{catsError}</div>
            ) : (
              <select
                className="form-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">-- All categories --</option>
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

          <div className="d-flex gap-2 align-items-end ms-2">
            <button className="btn btn-primary" onClick={applyFilter}>
              Apply Filter
            </button>
            <button className="btn btn-outline-secondary" onClick={clearFilter}>
              Clear
            </button>
          </div>
        </div>
      </div>

      <div className="card mb-3">
        <div className="card-body d-flex flex-wrap gap-2 align-items-center">
          <div className="ms-auto d-flex align-items-center gap-3">
            <div className="small text-muted">
              Showing {forms.length} records on this page
            </div>
            <div className="d-flex align-items-center">
              <label className="form-label me-2 mb-1 small">Rows:</label>
              <select
                className="form-select form-select-sm"
                style={{ width: 90 }}
                value={perPage}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  const allowed = [10, 25, 50];
                  const next = allowed.includes(val) ? val : 10;
                  setPerPage(next);
                  setPage(1);
                  if (searchTerm && searchTerm.trim() !== "") {
                    fetchForms({
                      useSearch: true,
                      searchQuery: searchTerm.trim(),
                      pageToUse: 1,
                    });
                  } else if (selectedCategory && selectedCategory !== "") {
                    fetchForms({ useFilter: true, pageToUse: 1 });
                  } else {
                    fetchForms({ useFilter: false, pageToUse: 1 });
                  }
                }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-3 mt-3">
        <button
        className="btn btn-outline-info me-2"
        onClick={() => {
          const next = dateOrder === "asc" ? "desc" : "asc";
          setDateOrder(next);
          fetchSortedByDate({ pageToUse: 1, order: next });
        }}
        title={`Sort by Date (${
          dateOrder === "asc" ? "ascending" : "descending"
        })`}
      >
        Sort Date {dateOrder === "asc" ? "(Asc)" : "(Desc)"}
      </button>

      <button
        className="btn btn-outline-info "
        onClick={() => {
          const next = nameOrder === "asc" ? "desc" : "asc";
          setNameOrder(next);
          fetchSortedByName({ pageToUse: 1, order: next });
        }}
        title={`Sort by Name (${
          nameOrder === "asc" ? "ascending" : "descending"
        })`}
      >
        Sort Name {nameOrder === "asc" ? "(Asc)" : "(Desc)"}
      </button>
      </div>

      {loading && (
        <div className="text-center my-4">
          <div className="spinner-border" />
        </div>
      )}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="table-responsive d-none d-md-block">
        <table className="table table-striped table-hover">
          <thead>
            <tr>
              <th style={{ width: "5%" }}>Sr. No.</th>
              <th style={{ width: "35%" }}>Name</th>
              <th style={{ width: "15%" }}>Date</th>
              <th style={{ width: "15%" }}>Category</th>
              <th style={{ width: "15%" }}>Actions</th>
              <th style={{ width: "15%" }}>Update</th>
            </tr>
          </thead>
          <tbody>
            {forms.length === 0 && !loading && (
              <tr>
                <td colSpan="6" className="text-center">
                  No forms found
                </td>
              </tr>
            )}
            {forms.map((f, idx) => (
              <tr key={f.id || f.formId || idx}>
                <td>{(page - 1) * perPage + idx + 1}</td>
                <td style={{ wordBreak: "break-word" }}>{f.name}</td>
                <td>
                  {f.date ? new Date(f.date).toLocaleDateString("en-GB") : "-"}
                </td>
                <td>{f.category || "-"}</td>

                <td>
                  <div className="d-flex flex-wrap gap-2">
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(f.id || f.formId)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
                <td>
                  <div className="d-flex flex-wrap gap-2">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() =>
                        navigate(`/admin/form/${f.id || f.formId}`)
                      }
                    >
                      Update
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-block d-md-none">
        {forms.length === 0 && !loading && (
          <div className="text-center text-muted">No forms found</div>
        )}

        <div className="d-flex flex-column gap-3">
          {forms.map((f, idx) => (
            <div key={f.id || f.formId || idx} className="card shadow-sm">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <div className="small">
                      <span className="me-2">
                        {(page - 1) * perPage + idx + 1} :{" "}
                      </span>
                      <span>{f.name}</span>
                      <div className="small text-muted">
                        Date:{" "}
                        {f.date
                          ? new Date(f.date).toLocaleDateString("en-GB")
                          : "-"}
                      </div>
                      <div className="small">Category: {f.category || "-"}</div>
                    </div>
                  </div>
                  <div className="text-end">
                    <div
                      className="small text-muted file-name"
                      style={{ maxWidth: 120 }}
                    >
                      {f.filename || f.originalName || "—"}
                    </div>
                  </div>
                </div>

                <div className="card-actions mt-2 d-flex flex-column flex-sm-row">
                  <button
                    className="btn btn-sm btn-outline-primary ms-sm-2"
                    onClick={() => navigate(`/admin/form/${f.id || f.formId}`)}
                  >
                    Update
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger ms-sm-2"
                    onClick={() => handleDelete(f.id || f.formId)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mt-3 mb-3">
        <div>
          <button
            className="btn btn-outline-secondary me-2"
            disabled={page <= 1}
            onClick={() => goToPage(1)}
          >
            First
          </button>
          <button
            className="btn btn-outline-secondary me-2"
            disabled={page <= 1}
            onClick={() => goToPage(page - 1)}
          >
            Prev
          </button>
          <button
            className="btn btn-outline-secondary me-2"
            disabled={page >= pages}
            onClick={() => goToPage(page + 1)}
          >
            Next
          </button>
          <button
            className="btn btn-outline-secondary"
            disabled={page >= pages}
            onClick={() => goToPage(pages)}
          >
            Last
          </button>
        </div>
      </div>
      <div className="small text-muted">
        Page {page} / {pages} — {total} total
      </div>
    </div>
  );
}
