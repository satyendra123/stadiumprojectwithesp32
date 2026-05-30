import React, { useState } from "react";
import { Container, Row, Col, Form, Button, Breadcrumb } from "react-bootstrap";
import axios from "axios";
import Swal from "sweetalert2";

const AddPavilion = () => {
  const [formData, setFormData] = useState({
    name: "",
    active: "",
    number_of_gates: "",
    capacity: "",
  });

  const API_PATH = process.env.REACT_APP_API_PATH;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("user-info");

    if (!token) {
      Swal.fire({
        title: "Error!",
        text: "Authorization token not found. Please login again.",
        icon: "error",
        confirmButtonText: "OK",
      });
      return;
    }

    const config = {
      headers: {
        Authorization: `Token ${token}`,
        "Content-Type": "application/json",
      },
    };

    if (!formData.name || !formData.active) {
      Swal.fire({
        title: "Warning!",
        text: "Please fill in all required fields.",
        icon: "warning",
        confirmButtonText: "OK",
      });
      return;
    }

    try {
      const response = await axios.post(
        `${API_PATH}/validation/pavilion`,
        formData,
        config
      );

      if (response.data.status === "success") {
        Swal.fire({
          title: "Success!",
          text: response.data.msg,
          icon: "success",
          confirmButtonText: "OK",
        }).then(() => {
          setFormData({ name: "", active: "", capacity: "", number_of_gates: "" });
        });
      } else {
        Swal.fire({
          title: "Error!",
          text: response.data.msg || "Something went wrong!",
          icon: "error",
          confirmButtonText: "OK",
        });
      }
    } catch (error) {
      console.error("Error submitting the form:", error);

      if (error.response) {
        Swal.fire({
          title: "Error!",
          text:
            error.response.status === 400
              ? "Unauthorized: " + (error.response.data.msg || "Check the token or login again.")
              : `Error status: ${error.response.status}. Please try again.`,
          icon: "error",
          confirmButtonText: "OK",
        });
      } else if (error.request) {
        Swal.fire({
          title: "Error!",
          text: "No response from the server. Please try again later.",
          icon: "error",
          confirmButtonText: "OK",
        });
      } else {
        Swal.fire({
          title: "Error!",
          text: "An error occurred. Please try again.",
          icon: "error",
          confirmButtonText: "OK",
        });
      }
    }
  };

  return (
    <Container fluid className="mt-4">
      <Row>
        <Col>
          <h3>Stadium Blocks Sections</h3>
          <p>Register new stadium block section here</p>
          <Breadcrumb>
            <Breadcrumb.Item active>Stadium Blocks Sections</Breadcrumb.Item>
          </Breadcrumb>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col>
          <div className="card">
            <div style={{ height: "75vh" }} className="card-body">
              <h5 className="card-title text-start mt-3">Enter the Details of Block Section</h5>

              <Form onSubmit={handleSubmit}>
                <Row className="mb-4">
                  <Col xs={12}>
                    <Form.Group controlId="name">
                      <Form.Label className="text-start d-block">
                        Block Name <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter Block Name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="mb-4">
                  <Col xs={12}>
                    <Form.Group controlId="number_of_gates">
                      <Form.Label className="text-start d-block">Number of Gates</Form.Label>
                      <Form.Control
                        type="number"
                        placeholder="Enter Number of Gates"
                        name="number_of_gates"
                        value={formData.number_of_gates}
                        onChange={handleChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="mb-4">
                  <Col xs={12}>
                    <Form.Group controlId="capacity">
                      <Form.Label className="text-start d-block">Capacity</Form.Label>
                      <Form.Control
                        type="number"
                        placeholder="Enter Capacity"
                        name="capacity"
                        value={formData.capacity}
                        onChange={handleChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="mb-4">
                  <Col xs={12}>
                    <Form.Group controlId="formStatus">
                      <Form.Label className="text-start d-block">Active</Form.Label>
                      <Form.Select
                        name="active"
                        value={formData.active}
                        onChange={handleChange}
                        required
                      >
                        <option value="" disabled>
                          Select Status
                        </option>
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col className="d-flex justify-content-start" xs={12}>
                    <Button variant="primary" type="submit" className="mr-2 me-3" style={{ marginTop: "10px" }}>
                      Submit
                    </Button>
                    <Button
                      variant="secondary"
                      type="button"
                      style={{ marginTop: "10px" }}
                      onClick={() => setFormData({ name: "", active: "", capacity: "", number_of_gates: "" })}
                    >
                      Cancel
                    </Button>
                  </Col>
                </Row>
              </Form>
            </div>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default AddPavilion;
