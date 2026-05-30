import React, { useEffect, useState } from "react";
import axios from "axios";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import Swal from "sweetalert2";

function AddSector() {
  const [gates, setGates] = useState([]);
  const [subGates, setSubGates] = useState([]);
  const [formData, setFormData] = useState({
    pavilionGate: "",
    pavilionSubGate: "",
    standName: "",
    sectorCode: "",
    capacity: "",
    sectorStatus: "",
  });
  const API_PATH = process.env.REACT_APP_API_PATH;

  useEffect(() => {
    const token = localStorage.getItem("user-info");

    // Fetch Gates
    axios
      .get(`${API_PATH}/validation/gate`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      })
      .then((response) => {
        setGates(response.data);
      })
      .catch((error) => {
        console.error("Error fetching gates:", error);
      });

    // Fetch Subgates
    axios
      .get(`${API_PATH}/validation/subgate`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      })
      .then((response) => {
        setSubGates(response.data);
      })
      .catch((error) => {
        console.error("Error fetching subgates:", error);
      });
  }, [API_PATH]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Handle form submission
// Inside handleSubmit function
const handleSubmit = (e) => {
  e.preventDefault();
  const token = localStorage.getItem("user-info");

  const dataToSubmit = {
    stand_name: formData.standName,
    capacity: formData.capacity,
    sector_code: parseInt(formData.sectorCode),
    active: formData.sectorStatus === "active" ? true : false,
    gate_sector: parseInt(formData.pavilionGate),
    subgate_sector: parseInt(formData.pavilionSubGate),
  };

  axios
    .post(`${API_PATH}/validation/sector`, dataToSubmit, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
    })
    .then((response) => {
      Swal.fire({
        title: "Success!",
        text: "Sector added successfully!",
        icon: "success",
        confirmButtonColor: "#3085d6",
      });

      console.log("Success:", response.data);

      // Reset the form after successful submission
      setFormData({
        pavilionGate: "",
        pavilionSubGate: "",
        standName: "",
        sectorCode: "",
        capacity: "",
        sectorStatus: "",
      });
    })
    .catch((error) => {
      console.error("Error adding sector:", error);
      Swal.fire({
        title: "Error!",
        text: "Failed to add sector. Please try again.",
        icon: "error",
        confirmButtonColor: "#d33",
      });
    });
};



  return (
    <div className="mt-4">
      <Container fluid>
        <h1>Add Sector</h1>
        <p>Register new sector in the stadium Gate</p>
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <a href="/dashboard">Dashboard</a>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Sector
            </li>
          </ol>
        </nav>

        <div className="card p-4 dynamic-height-card">
          <Form onSubmit={handleSubmit}>
            <h4>Enter the Details of Sector.</h4>
            <Row className="mt-3">
              <Col xs={12} md={6}>
                <Form.Group controlId="pavilionGate">
                  <Form.Label className="mb-4">
                    Select Pavilion - Gate{" "}
                    <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Form.Select
                    name="pavilionGate"
                    value={formData.pavilionGate}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Pavilion - Gate</option>
                    {gates.map((gate) => (
                      <option key={gate.id} value={gate.id}>
                        {gate.gate_name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row className="mt-3">
              <Col xs={12} md={6}>
                <Form.Group controlId="pavilionSubGate">
                  <Form.Label className="mb-4">Pavilion - Sub Gate</Form.Label>
                  <Form.Select
                    name="pavilionSubGate"
                    value={formData.pavilionSubGate}
                    onChange={handleChange}
                  >
                    <option value="">Select Pavilion - Sub Gate</option>
                    {subGates.map((subGate) => (
                      <option key={subGate.id} value={subGate.id}>
                        {subGate.subgate_name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col xs={12} md={6}>
                <Form.Group controlId="standName">
                  <Form.Label className="mb-4">
                    Enter Stand Name <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="standName"
                    value={formData.standName}
                    onChange={handleChange}
                    placeholder="Stand Name"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row className="mt-3">
              <Col xs={12} md={6}>
                <Form.Group controlId="sectorCode">
                  <Form.Label className="mb-4">
                    Enter Sector Code <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Form.Control
                    type="number"
                    name="sectorCode"
                    value={formData.sectorCode}
                    onChange={handleChange}
                    placeholder="Sector Code"
                    required
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={6}>
                <Form.Group controlId="capacity">
                  <Form.Label className="mb-4">
                    Enter Capacity <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Form.Control
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleChange}
                    placeholder="Enter capacity"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row className="mt-3">
              <Col xs={12} md={6}>
                <Form.Group controlId="sectorStatus">
                  <Form.Label className="mb-4">
                    Sector Status <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <Form.Select
                    name="sectorStatus"
                    value={formData.sectorStatus}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Status</option>
                    <option value="active">Active</option>
                    <option value="deactive">Inactive</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Button variant="primary" type="submit" className="mt-4">
              Submit
            </Button>
          </Form>
        </div>
      </Container>
    </div>
  );
}

export default AddSector;
