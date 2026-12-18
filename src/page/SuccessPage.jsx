import React from "react";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";


function SuccessPage() {
  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6 text-center">
          <div className="card shadow">
            <div className="card-body">
              <h2 className="text-success mb-4">Form Submitted Successfully!</h2>
              <p className="mb-4">Your form has been successfully submitted.</p>
              <Link to="/" className="btn btn-primary">
                Submit Another Form
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SuccessPage;
