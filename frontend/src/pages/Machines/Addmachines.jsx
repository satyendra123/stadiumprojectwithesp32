import React, { useState, useEffect } from "react";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import axios from "axios";
import Swal from "sweetalert2";

const Addmachines = () => {
  const [gates, setGates] = useState([]);
  const [formData, setFormData] = useState({
    gate_id: "",
    name: "",
    active: "",
  });
  
  const API_PATH = process.env.REACT_APP_API_PATH;

  const token = localStorage.getItem("user-info");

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
        Swal.fire("Error", "Failed to fetch gates. Please try again.", "error");
      }
    };

    fetchGates();
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.gate_id) {
      Swal.fire("Warning", "Please select a gate.", "warning");
      return;
    }

    try {
      const url = `${API_PATH}/validation/machine`;

      await axios.post(
        url,
        {
          name: formData.name,
          gate: formData.gate_id,
          active: formData.active,
        },
        {
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      Swal.fire("Success", "Machine added successfully!", "success");

      setFormData({
        gate_id: "",
        name: "",
        active: "",
      });
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Failed to add machine. Please try again.",
        "error"
      );
    }
  };

  return (
    <Container fluid className="mt-4">
      <h2 className="mb-4">Stadium Gate Machine</h2>
      <p>
        Register new stadium Gate Machine <strong>(Full Height Turnstile)</strong> in Pavilion!
      </p>
      <div style={{ minHeight: "70vh" }} className="card">
        <Form style={{ width: "90%", marginLeft: "55px" }} onSubmit={handleSubmit}>
          <Row style={{ marginTop: "40px" }}>
            <Col xs={12}>
              <Form.Group controlId="pavilionSelect" className="mb-4">
                <h4>Enter the Details of Gate Section.</h4>
                <Form.Label className="mb-4">
                  Select gate (Pavilion) <span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control
                  as="select"
                  name="gate_id"
                  value={formData.gate_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Gate</option>
                  {gates.map((gate) => (
                    <option key={gate.id} value={gate.id}>
                      {gate.gate_name}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={12}>
              <Form.Group controlId="formMachineName" className="mb-4">
                <Form.Label>Machine Name</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter Machine Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={12}>
              <Form.Group controlId="active" className="mb-1">
                <Form.Label>Status</Form.Label>
                <Form.Select
                  name="active"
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

          <Row className="mt-5">
            <Col xs={12} className="d-flex justify-content-start">
              <Button variant="primary" type="submit" className="me-4">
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
};

export default Addmachines;
