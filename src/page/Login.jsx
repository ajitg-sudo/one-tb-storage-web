// src/pages/AdminLogin.jsx
import React, { useState } from 'react';
import { useAuth } from '../context/authContext';
import { useNavigate } from 'react-router-dom';
import Navbar from '../component/Navbar';

export default function Login() {
  const { login, error } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (res.ok) {
      navigate('/admin/dashboard');
    }
  };

  return (
    <>
    {/* <Navbar/> */}
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow">
            <div className="card-body">
              <h3 className="text-center mb-4">ADMIN LOGIN</h3>
              <form onSubmit={submit}>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} required />
                </div>
                <div className="d-grid">
                  <button className="btn btn-primary" disabled={submitting}>
                    {submitting ? (<><span className="spinner-border spinner-border-sm me-2" />Logging in...</>) : 'Login'}
                  </button>
                </div>
                {error && <div className="mt-3 alert alert-danger">{error}</div>}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
