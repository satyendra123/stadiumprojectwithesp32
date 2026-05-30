import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  Container,
  Row,
  Col,
  Table,
  Breadcrumb,
  Button,
  Card,
  Modal,
  Form,
} from "react-bootstrap";
import axios from "axios";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
const Managesubdevices = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMachine, setSelectedMachine] = useState(null); // State to store selected machine details
  const [showModal, setShowModal] = useState(false); // State to control the modal visibility
  const [formData, setFormData] = useState({}); // State to store form data for editing
  const API_PATH = process.env.REACT_APP_API_PATH;

  const token = localStorage.getItem("user-info"); // Replace with your actual token
   // Function to download data as an Excel file
   const handleDownloadExcel = () => {
    if (data.length === 0) {
      alert("No data available to download.");
      return;
    }

    // Format the data for Excel
    const formattedData = data.map((item, index) => ({
      "#": index + 1,
      "Connected Pavilion (Gate)": item.gate_name || "N/A",
      "Machine Name": item.name || "N/A",
    }));

    // Convert JSON data to a worksheet
    const ws = XLSX.utils.json_to_sheet(formattedData);

    // Create a new workbook and append the worksheet
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Machines Data");

    // Write the Excel file and trigger download
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const excelBlob = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(excelBlob, "Machines_Data.xlsx");
  };

  useEffect(() => {
    // Fetch data from the API
    const fetchData = async () => {
      try {
        const response = await axios.get(`${API_PATH}/validation/machine`, {
          headers: {
            Authorization: `Token ${token}`, // Add the token to the Authorization header
          },
        });
        setData(response.data); // Assuming the API returns an array of objects
        setLoading(false);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to fetch data.");
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const handleEdit = async (id) => {
    try {
      const response = await axios.get(`${API_PATH}/validation/machine/${id}`, {
        headers: {
          Authorization: `Token ${token}`, // Add the token to the Authorization header
        },
      });
      setSelectedMachine(response.data); // Store the selected machine details
      setFormData(response.data); // Set form data for the modal
      setShowModal(true); // Show the modal to edit the details
    } catch (err) {
      console.error("Error fetching machine details:", err);
      setError("Failed to fetch machine details.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });
  
    if (result.isConfirmed) {
      try {
        await axios.delete(`${API_PATH}/validation/machine/${id}/`, {
          headers: { Authorization: `Token ${token}` },
        });
  
        setData((prevData) => prevData.filter((item) => item.id !== id));
  
        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: "The machine has been deleted.",
        });
      } catch (err) {
        console.error("Error deleting machine:", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to delete machine.",
        });
      }
    }
  };

  const handleSaveChanges = async () => {
    try {
      await axios.put(`${API_PATH}/validation/machine/${formData.id}/`, formData, {
        headers: { Authorization: `Token ${token}` },
      });
  
      setData((prevData) =>
        prevData.map((item) => (item.id === formData.id ? formData : item))
      );
      setShowModal(false);
  
      Swal.fire({
        icon: "success",
        title: "Updated Successfully",
        text: "The machine details have been updated.",
      });
    } catch (err) {
      console.error("Error updating machine:", err);
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: "Failed to update machine details.",
      });
    }
  };

  return (
    <Container fluid className="p-4">
      <Row className="mb-3">
        <Col xs={12} lg={8} className="mb-2 mb-lg-0">
          <h2>Registered Stadium Pavilion Gates Machines Sections</h2>
          <p>All registered Stadium Pavilion Gates Machines (Full Height Turnstile)</p>
        </Col>
        <Col xs={12} lg={4} className="d-flex justify-content-lg-end align-items-center">
        <Button variant="primary" onClick={handleDownloadExcel}>
            Excel <i className="bi bi-download"></i>
          </Button>
        </Col>
      </Row>
      <Row>
        <Col xs={12}>
          <Breadcrumb>
            <Breadcrumb.Item href="#">Dashboard</Breadcrumb.Item>
            <Breadcrumb.Item active>Live Logs</Breadcrumb.Item>
          </Breadcrumb>
        </Col>
      </Row>

      <Row className="flex-grow-1">
        <Col xs={12}>
          <Card style={{ height: "100vh" }} className="mt-3 flex-grow-1">
            <Card.Header className="bg-white">
              <div className="d-flex">
                <strong>Registered Stadium Gates Devices</strong>
              </div>
            </Card.Header>
            <Card.Body className="d-flex flex-column">
              {loading ? (
                <p>Loading data...</p>
              ) : error ? (
                <p className="text-danger">{error}</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <Table striped hover responsive className="mb-0">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Connected Pavilion (Gate)</th>
                        <th>Machine Name</th>
                        <th>Status</th>
                        <th>Date Time</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.map((item, index) => (
                        <tr key={item.id || index}>
                          <td>{index + 1}</td>
                          <td>{item.gate_name || "N/A"}</td>
                          <td>{item.name || "N/A"}</td>
                          <td>{item.active !== undefined ? (item.active ? "Active" : "Inactive") : "N/A"}</td>
                          <td>{new Date(item.updated_at).toLocaleString() || "N/A"}</td>
                          <td>
                            <Button
                              variant="primary"
                              className="me-2"
                              onClick={() => handleEdit(item.id)}
                            >
                              <i className="bi bi-pencil-square"></i>
                            </Button>
                            <Button
                              variant="danger"
                              onClick={() => handleDelete(item.id)}
                            >
                              <i className="bi bi-trash"></i>
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal for editing machine details */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Machine Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedMachine ? (
            <Form>
              <Form.Group controlId="gateName">
                <Form.Label>Connected Pavilion (Gate)</Form.Label>
                <Form.Control
                  type="text"
                  name="gate_name"
                  value={formData.gate_name || ""}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group controlId="machineName">
                <Form.Label>Machine Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name || ""}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group controlId="active">
  <Form.Label>Status</Form.Label>
  <Form.Control
    as="select"
    name="active"
    value={formData.active ? "true" : "false"}
    onChange={(e) => 
      setFormData((prevData) => ({
        ...prevData,
        active: e.target.value === "true", // Convert string to boolean
      }))
    }
  >
    <option value="true">Active</option>
    <option value="false">Inactive</option>
  </Form.Control>
</Form.Group>

              <Form.Group controlId="updatedAt">
                <Form.Label>Last Updated</Form.Label>
                <Form.Control
                  type="text"
                  readOnly
                  value={new Date(formData.updated_at).toLocaleString() || "N/A"}
                />
              </Form.Group>
            </Form>
          ) : (
            <p>Loading machine details...</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={handleSaveChanges}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Managesubdevices;
