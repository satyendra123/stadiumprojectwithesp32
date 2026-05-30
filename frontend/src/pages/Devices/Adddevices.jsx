import React, { useState, useEffect } from "react";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import axios from "axios";
import Swal from "sweetalert2";
const Adddevices = () => {
  const [machines, setMachines] = useState([]);
  const [deviceData, setDeviceData] = useState({
    device_name: "",
    device_machine: "",
    device_ip: "",
    active: "", // Initially set to an empty string
  });
  const API_PATH = process.env.REACT_APP_API_PATH;

  // Fetch machine data from the API with token
  useEffect(() => {
    const token = localStorage.getItem("user-info"); // Adjust if you store the token elsewhere

    axios
      .get(`${API_PATH}/validation/machine`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      })
      .then((response) => {
        setMachines(response.data); // Assuming response.data contains the machine array
      })
      .catch((error) => {
        console.error("Error fetching machines:", error);
      });
  }, []);

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    const token = localStorage.getItem("user-info");
  
    const dataToSend = {
      device_name: deviceData.device_name,
      device_machine: deviceData.device_machine,
      device_ip: deviceData.device_ip,
      active: deviceData.active,
    };
  
    axios
      .post(`${API_PATH}/validation/device`, dataToSend, {
        headers: { Authorization: `Token ${token}` },
      })
      .then(() => {
        Swal.fire({
          title: "Success!",
          text: "Device registered successfully",
          icon: "success",
          confirmButtonColor: "#3085d6",
        });
  
        setDeviceData({
          device_name: "",
          device_machine: "",
          device_ip: "",
          active: "",
        });
      })
      .catch(() => {
        Swal.fire({
          title: "Error!",
          text: "Failed to register the device",
          icon: "error",
          confirmButtonColor: "#d33",
        });
      });
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Handle active status as boolean
    if (name === "active") {
      setDeviceData((prevData) => ({
        ...prevData,
        [name]: value === "true", // Convert string "true" to boolean true, and "false" to false
      }));
    } else {
      setDeviceData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  return (
    <Container fluid className="mt-4">
      <h2 className="mb-4">Stadium Machines Devices Sections</h2>
      <p>Register new device here!</p>
      <div style={{ minHeight: "80vh" }} className="card">
        <Form onSubmit={handleSubmit} style={{ width: "90%", marginLeft: "55px" }}>
          <Row style={{ marginTop: "40px" }}>
            <Col xs={12}>
              <Form.Group controlId="pavilionSelect" className="mb-4">
                <h4>Enter the details of device.</h4>
                <Form.Label className="mb-4">
                  Select Machine (Full Height Turnstile) <span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control
                  as="select"
                  name="device_machine"
                  value={deviceData.device_machine}
                  onChange={handleChange}
                >
                  <option value="">Select Machine Full height Turnstile</option>
                  {machines.map((machine) => (
                    <option key={machine.id} value={machine.id}>
                      {machine.name}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={12}>
              <Form.Group controlId="formDeviceID" className="mb-4">
                <Form.Label>Device IP</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter Device Ip"
                  name="device_ip" // Name matches with data key
                  value={deviceData.device_ip} // Device ID state value
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={12}>
              <Form.Group controlId="formDeviceName" className="mb-4">
                <Form.Label>Device Name</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter Device Name"
                  name="device_name"
                  value={deviceData.device_name} // Device name controlled by state
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col xs={12}>
              <Form.Group controlId="active" className="mb-4">
                <Form.Label>Status</Form.Label>
                <Form.Select
                  name="active"
                  value={deviceData.active} // Ensure the value is either "true" or "false"
                  onChange={handleChange}
                  required
                >
                  <option value="" disabled>
                    Select Status
                  </option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row className="">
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

export default Adddevices;
