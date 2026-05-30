import React, { useState } from "react";
import { Container, Row, Col, Form, Button, Breadcrumb } from "react-bootstrap";
import axios from "axios";
import Swal from "sweetalert2";

const AddAccreditationCard = () => {
  const [category, setCategory] = useState("");
  const [file, setFile] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const apiPath = process.env.REACT_APP_API_PATH;
    const token = localStorage.getItem("user-info");

    if (!token) {
      Swal.fire("Error", "Authentication token is missing. Please log in again.", "error");
      return;
    }

    if (!category) {
      Swal.fire("Error", "Please select an accreditation category.", "error");
      return;
    }

    if (!file) {
      Swal.fire("Error", "Please upload a file.", "error");
      return;
    }

    const formData = new FormData();
    formData.append("file_type", category);
    formData.append("file", file);

    try {
      const response = await axios.post(`${apiPath}/match/upload/accred/data`, formData, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (response.status === 201) {
        Swal.fire("Success", "Accreditation data uploaded successfully!", "success");
        setCategory("");
        setFile(null);
        document.getElementById("formFile").value = "";
      } else {
        Swal.fire("Error", "Failed to upload data. Please try again.", "error");
      }
    } catch (error) {
      Swal.fire("Error", error.response?.data?.message || "An error occurred.", "error");
    }
  };

  return (
    <Container fluid className="mt-4">
      <h2 className="mb-5">Add Accreditation</h2>
      <p>Register new accreditation card</p>

      <Breadcrumb>
        <Breadcrumb.Item href="#">Dashboard</Breadcrumb.Item>
        <Breadcrumb.Item active>Accreditation</Breadcrumb.Item>
      </Breadcrumb>

      <div className="card dynamic-height-card p-4">
        <Form onSubmit={handleSubmit}>
          <h4 className="mt-4 mb-5">Enter the Details of Accreditation.</h4>

          <Row>
            <Col md={6}>
              <Form.Group controlId="formCategory" className="mb-4">
                <Form.Label>
                  Add Category <span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Select value={category} onChange={(e) => setCategory(e.target.value)} required>
                  <option value="">Select Category</option>
                  <option value="local">Local card</option>
                  <option value="central">Central card</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group controlId="formFile" className="mb-4">
                <Form.Label>
                  Upload File <span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control type="file" id="formFile" accept=".xlsx" onChange={handleFileChange} required />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mt-4">
            <Col md={12} className="d-flex flex-column flex-sm-row justify-content-start">
              <Button variant="primary" type="submit" className="mb-2 mb-sm-0 me-sm-3">
                Submit
              </Button>
              <Button
                variant="success"
                type="button"
                onClick={() => {
                  setCategory("");
                  setFile(null);
                  document.getElementById("formFile").value = "";
                  Swal.fire("Cancelled", "Form has been reset.", "info");
                }}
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

export default AddAccreditationCard;
