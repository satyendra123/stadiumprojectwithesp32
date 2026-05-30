import React, { useState, useEffect } from "react";
import { Container, Row, Col, Form, Button, Alert } from "react-bootstrap";
import axios from "axios";
import Swal from "sweetalert2";
import "./Addgate.css";

function Addsubgate() {
  const [gates, setGates] = useState([]); // State to store gate names
  const [selectedGate, setSelectedGate] = useState(""); // State to store selected gate
  const [formData, setFormData] = useState({
    subgate_name: "",
    subgate_id: "",
    total_tickets: "",
    active: "",
  });
  const API_PATH = process.env.REACT_APP_API_PATH;


  const token = localStorage.getItem("user-info");

  // Fetch gate names from the API
  useEffect(() => {
    const fetchGates = async () => {
      try {
        const response = await axios.get(`${API_PATH}/validation/gate`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });
        setGates(response.data);
      } catch (error) {
        console.error("Error fetching gates:", error.response?.data || error.message);
      }
    };

    if (token) {
      fetchGates();
    } else {
      console.error("Token is missing or invalid.");
    }
  }, [token]);

  // Handle form field changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const postData = {
      subgate_name: formData.subgate_name,
      subgate_id: formData.subgate_id,
      total_tickets: formData.total_tickets,
      active: formData.active,
      subgate_gate: selectedGate,
    };
  
    try {
      const response = await axios.post(
        `${API_PATH}/validation/subgate`,
        postData,
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );
  
      // Show SweetAlert on success
      Swal.fire({
        title: "Success!",
        text: response.data.message || "Subgate added successfully!",
        icon: "success",
        confirmButtonText: "OK",
      });
  
      setFormData({
        subgate_name: "",
        subgate_id: "",
        total_tickets: "",
        active: "",
      });
      setSelectedGate("");
    } catch (error) {
      // Show SweetAlert on error
      Swal.fire({
        title: "Error!",
        text:
          error.response?.data?.message ||
          "Failed to add subgate. Please try again.",
        icon: "error",
        confirmButtonText: "OK",
      });
    }
  };
  

  return (
    <Container fluid>
      <h1>Stadium Subgate</h1>
      <p>Register a new stadium subgate in Pavilion!</p>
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
        <Form onSubmit={handleSubmit}>
          <Row>
            <Col xs={12}>
              <Form.Group controlId="pavilionSelect">
                <h4>Enter the Details of Gate Section</h4>
                <Form.Label>Select Gate (Pavilion) *</Form.Label>
                <Form.Control
                  as="select"
                  name="pavilion_name"
                  value={selectedGate}
                  onChange={(e) => setSelectedGate(e.target.value)}
                >
                  <option value="">Select (Gate)</option>
                  {gates.map((gate, index) => (
                    <option key={index} value={gate.id}>
                      {gate.gate_name}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>
          </Row>

          <Row className="mt-3">
            <Col xs={12} md={4}>
              <Form.Group controlId="subgatename">
                <Form.Label>Sub Gate Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="subgate_name"
                  value={formData.subgate_name}
                  onChange={handleInputChange}
                  placeholder="Enter Sub Gate Name"
                />
              </Form.Group>
            </Col>
            <Col xs={12} md={4}>
              <Form.Group controlId="subgatecode">
                <Form.Label>Sub Gate Code *</Form.Label>
                <Form.Control
                  type="text"
                  name="subgate_id"
                  value={formData.subgate_id}
                  onChange={handleInputChange}
                  placeholder="Enter Sub Gate Code"
                />
              </Form.Group>
            </Col>
            <Col xs={12} md={4}>
              <Form.Group controlId="totalSeats">
                <Form.Label>Total Tickets *</Form.Label>
                <Form.Control
                  type="text"
                  name="total_tickets"
                  value={formData.total_tickets}
                  onChange={handleInputChange}
                  placeholder="Enter Total Tickets"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={12}>
              <Form.Group controlId="active" className="mb-4">
                <Form.Label>Status *</Form.Label>
                <Form.Select
                  name="active"
                  value={formData.active}
                  onChange={handleInputChange}
                >
                  <option value="">Select Status</option>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row className="mt-4">
            <Col xs={12}>
              <Button variant="primary" type="submit" className="me-2">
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
  );
}

export default Addsubgate;
