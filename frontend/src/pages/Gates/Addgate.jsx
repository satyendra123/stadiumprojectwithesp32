import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2"; // Import SweetAlert2
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import "./Addgate.css";

function Addgate() {
  const [pavilions, setPavilions] = useState([]); // State to hold pavilions
  const [formData, setFormData] = useState({
    gate_id: "",
    gate_name: "",
    total_tickets: "",
    active: "",
    pavilion: "",
  }); // State for form data
  const API_PATH = process.env.REACT_APP_API_PATH;

  const [error, setError] = useState("");

  // Get token from localStorage
  const token = localStorage.getItem("user-info");

  // Fetch pavilions from API
  useEffect(() => {
    if (token) {
      axios
        .get(`${API_PATH}/validation/pavilion`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        })
        .then((response) => {
          setPavilions(response.data); // Assuming the response is an array of pavilions
        })
        .catch((error) => {
          console.error("Error fetching pavilions:", error);
          setError("Failed to load pavilions. Please try again.");
        });
    } else {
      setError("User not authenticated. Please log in.");
    }
  }, [token]);

  // Handle form input changes
  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [id]: value,
    }));
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!token) {
      setError("User not authenticated. Please log in.");
      return;
    }

    const { pavilion, ...payload } = formData;
    payload.pavilion = parseInt(pavilion, 10); // Ensure pavilion ID is a number

    axios
      .post(`${API_PATH}/validation/gate/${pavilion}/`, payload, {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      })
      .then((response) => {
        // Show SweetAlert on success
        Swal.fire({
          title: "Success!",
          text: "Gate added successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });

        setError("");
        setFormData({
          gate_id: "",
          gate_name: "",
          total_tickets: "",
          active: "",
          pavilion: "",
        });
      })
      .catch((error) => {
        console.error("Error submitting data:", error);
        setError("Failed to add the gate. Please try again.");
      });
  };

  return (
    <div>
      <Container fluid>
        <h1>Stadium Gate</h1>
        <p>Register new stadium Gate in Pavilion!</p>
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <a href="/dashboard">Dashboard</a>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Gates
            </li>
          </ol>
        </nav>

        <div className="card p-4 dynamic-height-card">
          {error && <p className="text-danger">{error}</p>}
          <Form className="mt-4" style={{ width: "100%", height: "50vh" }} onSubmit={handleSubmit}>
            <Row>
              <Col xs={12}>
                <Form.Group controlId="pavilion" className="mb-3">
                  <h4>Enter the Details of Gate Section.</h4>
                  <Form.Label>
                    Select Pavilion <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Form.Control
                    as="select"
                    value={formData.pavilion}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Pavilion</option>
                    {pavilions.map((pavilion) => (
                      <option key={pavilion.id} value={pavilion.id}>
                        {pavilion.name}
                      </option>
                    ))}
                  </Form.Control>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col xs={12} md={4}>
                <Form.Group controlId="gate_name" className="mb-3">
                  <Form.Label>
                    Gate Name <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter Gate Name"
                    value={formData.gate_name}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={4}>
                <Form.Group controlId="gate_id" className="mb-3">
                  <Form.Label>
                    Gate Code <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter Gate Code"
                    value={formData.gate_id}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={4}>
                <Form.Group controlId="total_tickets" className="mb-3">
                  <Form.Label>
                    Total (No. of Seats) <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="Enter Total (No. of Seats)"
                    value={formData.total_tickets}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col xs={12}>
                <Form.Group controlId="active" className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    value={formData.active}
                    onChange={handleChange}
                    required
                  >
                    <option value="" disabled>
                      Select Status
                    </option>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col xs={12} className="d-flex justify-content-start mt-2">
                <Button variant="primary" type="submit" className="me-3">
                  Submit
                </Button>
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
              </Col>
            </Row>
          </Form>
        </div>
      </Container>
    </div>
  );
}

export default Addgate;
