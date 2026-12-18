import React, { useState } from "react";
import { Toast, ToastContainer, Form, Button, Card, Spinner } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import { base_url } from "../constant";
import { useAuth } from "../context/authContext";
import { Link } from "react-router-dom";

function CategoryForm() {
  const { token } = useAuth(); // assuming token is stored here
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    variant: "success",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setToast({
        show: true,
        message: "Category name is required",
        variant: "danger",
      });
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${base_url}/category/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create category");
      }

      setToast({
        show: true,
        message: "Category created successfully",
        variant: "success",
      });
      setName("");
    } catch (err) {
      setToast({
        show: true,
        message: err.message,
        variant: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-6 col-lg-4">
          <Card className="shadow-sm">
            <Card.Body>
              <Card.Title className="text-center mb-4">
                CREATE CATEGORY
              </Card.Title>

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>CATEGORY NAME</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter category name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </Form.Group>

                <Button
                  type="submit"
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? (
                    <Spinner size="sm" animation="border" />
                  ) : (
                    "CREATE CATEGORY"
                  )}
                </Button>
              </Form>

              <div className="text-center mt-3">
                <Link to="/categories">← Back to Categories</Link>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>

      <ToastContainer position="top-end" className="p-3">
        <Toast
          show={toast.show}
          bg={toast.variant}
          delay={3000}
          autohide
          onClose={() => setToast({ ...toast, show: false })}
        >
          <Toast.Body className="text-white">
            {toast.message}
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </div>
  );
}

export default CategoryForm;
