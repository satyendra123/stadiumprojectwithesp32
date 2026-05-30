import React, { useState, useEffect } from "react";
import axios from "axios";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import Swal from "sweetalert2";
const Addsubdevices = () => {
  const [machines, setMachines] = useState([]);
  const [formData, setFormData] = useState({
    sub_device_name: "",
    sub_device_id: "",
    active: "",
    device_sub_machine: "",
  });
  const API_PATH = process.env.REACT_APP_API_PATH;

  const token = localStorage.getItem("user-info");

  useEffect(() => {
    axios
      .get(`${API_PATH}/validation/submachine`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      })
      .then((response) => {
        if (Array.isArray(response.data)) {
          setMachines(response.data);
        }
      })
      .catch((error) => {
        console.error("Error fetching machines:", error);
      });
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "active" ? (value === "true") : value, // Convert active to boolean
    }));
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
  
    const submitData = {
      ...formData,
      active: formData.active === "true", // Ensure boolean value for active
    };
  
    axios
      .post(`${API_PATH}/validation/sub-device`, submitData, {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      })
      .then((response) => {
        Swal.fire({
          title: "Success!",
          text: "Sub Device added successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        setFormData({ sub_device_name: "", sub_device_id: "", active: "", device_sub_machine: "" }); // Reset form
      })
      .catch((error) => {
        Swal.fire({
          title: "Error!",
          text: "Failed to add sub device.",
          icon: "error",
          confirmButtonText: "OK",
        });
      });
  };

  return (
    <Container fluid className="mt-4">
      <h2 className="mb-4">Stadium Machines Sub Devices Sections</h2>
      <p>Register new sub device here!</p>
      <div style={{ minHeight: "75vh" }} className="card">
        <Form style={{ width: "90%", marginLeft: "55px" }} onSubmit={handleSubmit}>
          <Row style={{ marginTop: "40px" }}>
            <Col xs={12}>
              <Form.Group controlId="pavilionSelect" className="mb-4">
                <h4>Enter the details of sub device.</h4>
                <Form.Label className="mb-4">
                  Select SubMachine <span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Select
                  name="device_sub_machine"
                  value={formData.device_sub_machine}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select SubMachine (Turnstile)</option>
                  {machines.map((machine) => (
                    <option key={machine.id} value={machine.id}>
                      {machine.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={12}>
              <Form.Group controlId="formSubDeviceId" className="mb-4">
                <Form.Label>Sub Device Id</Form.Label>
                <Form.Control
                  type="text"
                  name="sub_device_id" // Fixed: Renamed to avoid conflict
                  placeholder="Enter Sub Device ID"
                  value={formData.sub_device_id}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={12}>
              <Form.Group controlId="formSubDeviceName" className="mb-4">
                <Form.Label>Sub Device Name</Form.Label>
                <Form.Control
                  type="text"
                  name="sub_device_name"
                  placeholder="Enter Sub Device Name"
                  value={formData.sub_device_name}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={12}>
              <Form.Group controlId="formStatus" className="mb-4">
                <Form.Label>Status</Form.Label>
                <Form.Select
                  name="active"
                  value={formData.active}
                  onChange={handleChange}
                  required
                >
                  <option value="" disabled>Select Status</option>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row style={{marginTop:"-8px"}}>
            <Col xs={12} className="d-flex justify-content-start">
              <Button variant="primary" type="submit" className="me-4">
                Submit
              </Button>
              <Button
                variant="secondary"
                type="button"
                onClick={() => setFormData({ sub_device_name: "", sub_device_id: "", active: "", device_sub_machine: "" })}
              >
                Cancel
              </Button>
            </Col>
          </Row>
        </Form>
      </div>
    </Container>
  );
};

export default Addsubdevices;
