import React, { useEffect, useState } from "react";
import axios from "axios";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import Swal from "sweetalert2";

const Addsubmachines = () => {
  const [formData, setFormData] = useState({
    name: "",
    active: "",
    sub_gate: "",
  });
  const API_PATH = process.env.REACT_APP_API_PATH;


  const [gates, setGates] = useState([]);
  const token = localStorage.getItem("user-info");

  useEffect(() => {
    const fetchGates = async () => {
      try {
        const response = await axios.get(`${API_PATH}/validation/subgate`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        setGates(response.data);
      } catch (error) {
        console.error("Error fetching gates:", error);
      }
    };

    fetchGates();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "active" ? value === "true" : value, // Ensure boolean conversion
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    try {
      await axios.post(`${API_PATH}/validation/submachine`, formData, {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      });
  
      Swal.fire({
        title: "Success!",
        text: "Sub Machine added successfully!",
        icon: "success",
        confirmButtonText: "OK",
      });
  
      setFormData({ name: "", active: "", sub_gate: "" }); // Reset form
    } catch (error) {
      console.error("Error adding Sub Machine:", error);
      Swal.fire({
        title: "Error!",
        text: "Failed to add Sub Machine.",
        icon: "error",
        confirmButtonText: "OK",
      });
    }
  };

  return (
    <Container fluid className="mt-4">
      <h2 className="mb-4">Stadium Sub Gate Sub Machine</h2>
      <p>
        Register new stadium Sub Gate Sub Machine (Turnstile) in Pavilion!{" "}
        <strong>(Full Height Turnstile)</strong> in Pavilion!
      </p>
      <div style={{ minHeight: "70vh" }} className="card">
        <Form style={{ width: "90%", marginLeft: "55px" }} onSubmit={handleSubmit}>
          <Row style={{ marginTop: "40px" }}>
            <Col xs={12}>
              <Form.Group controlId="pavilionSelect" className="mb-4">
                <h4>Enter the Details of (Sub Gate) Section.</h4>
                <Form.Label className="mb-4">
                  Select (Sub Gate) Section <span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control
                  as="select"
                  name="sub_gate"
                  value={formData.sub_gate}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a Sub Gate</option>
                  {gates.map((gate) => (
                    <option key={gate.id} value={gate.id}>
                      {gate.subgate_name}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={12}>
              <Form.Group controlId="formMachineName" className="mb-4">
                <Form.Label>Sub Machine Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter  Sub Machine Name"
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={12}>
              <Form.Group controlId="formStatus" className="mb-4">
                <Form.Label>Status</Form.Label>
                <Form.Select name="active" value={formData.active} onChange={handleChange} required>
                  <option value="">Select Status</option>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row className="mt-2">
            <Col xs={12} className="d-flex justify-content-start">
              <Button variant="primary" type="submit" className="me-4">
                Submit
              </Button>
              <Button variant="secondary" type="button" onClick={() => setFormData({ name: "", active: "", sub_gate: "" })}>
                Cancel
              </Button>
            </Col>
          </Row>
        </Form>
      </div>
    </Container>
  );
};

export default Addsubmachines;
