import React, { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Table,
  Breadcrumb,
  Button,
  Card,
  Spinner,
  Modal,
  Form,
} from "react-bootstrap";
import Swal from "sweetalert2";

import axios from "axios";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
const Managesubgate = () => {
  const [data, setData] = useState([]); // State to store API data
  const [loading, setLoading] = useState(true); // State to manage loading spinner
  const [error, setError] = useState(null); // State to manage errors
  const [showModal, setShowModal] = useState(false); // State for modal visibility
  const [selectedSubgate, setSelectedSubgate] = useState(null); // State to store selected subgate data
  const [updatedGateData, setUpdatedGateData] = useState(null); // State to track updated gate data
  const API_PATH = process.env.REACT_APP_API_PATH;
  // Replace with your actual token
  const token = localStorage.getItem("user-info");
  const exportToExcel = () => {
    if (data.length === 0) {
      alert("No data available to export.");
      return;
    }

    const formattedData = data.map(({ subgate_name, subgate_id, total_tickets}) => ({
      "Sub Gate Name": subgate_name,
      "Sub Gate Code": subgate_id,
      "Total Tickets": total_tickets,
    }));

    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sub Gates");

    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8" });

    saveAs(blob, "SubGates.xlsx");
  };
  // Function to fetch data
  const fetchData = async () => {
    try {
      const response = await axios.get(`${API_PATH}/validation/subgate`, {
        headers: {
          Authorization: `Token ${token}`, // Add token to request headers
        },
      });
      setData(response.data); // Update state with API data
      setLoading(false); // Stop loading
    } catch (err) {
      setError(err.message); // Handle errors
      setLoading(false); // Stop loading
    }
  };

  useEffect(() => {
    fetchData(); // Call the fetchData function when component mounts
  }, [token]); // Rerun if the token changes

  // Function to handle editing a subgate
  const handleEdit = async (id) => {
    try {
      const response = await axios.get(`${API_PATH}/validation/subgate/${id}`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });
      setSelectedSubgate(response.data); // Set selected subgate data for modal
      setUpdatedGateData(response.data); // Set initial gate data for update
      setShowModal(true); // Show modal
    } catch (err) {
      setError(err.message); // Handle errors
    }
  };

  // Function to delete 
  // Function to delete a gate

  const handleSaveChanges = async () => {
    if (token && updatedGateData) {
      try {
        await axios.put(
          `${API_PATH}/validation/subgate/${updatedGateData.id}/`,
          updatedGateData,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );
        Swal.fire("Success!", "Sub Gate updated successfully.", "success");
        fetchData(); // Refresh data after update
        setShowModal(false); // Close modal
      } catch (error) {
        Swal.fire("Error!", "Failed to update the gate.", "error");
      }
    }
  };
  
  const handleDeletesubGate = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(`${API_PATH}/validation/subgate/${id}/`, {
            headers: {
              Authorization: `Token ${token}`,
            },
          });
          Swal.fire("Deleted!", "Sub Gate has been deleted.", "success");
          fetchData(); // Refresh data after deletion
        } catch (error) {
          Swal.fire("Error!", "Failed to delete the gate.", "error");
        }
      }
    });
  };
  

  // Function to handle changes in the modal form
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUpdatedGateData((prevData) => ({
      ...prevData,
      [name]: name === "active" ? value === "true" : value, // Convert string to boolean
    }));
  };
  

  // Function to close the modal
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedSubgate(null); // Clear the selected subgate data
    setUpdatedGateData(null); // Clear updated gate data
  };

  return (
    <Container fluid className="p-4" style={{ minHeight: "100vh" }}>
      <Row className="mb-3">
        <Col xs={12} lg={8} className="mb-2 mb-lg-0">
          <h2>Registered Stadium Pavilion Sub Gates</h2>
          <p>All registered Stadium Pavilion Sub Gates</p>
        </Col>
        <Col
          xs={12}
          lg={4}
          className="d-flex justify-content-lg-end align-items-center"
        >
          <Button variant="success" onClick={exportToExcel}>
          <i className="bi bi-file-earmark-excel"></i> Download Excel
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
          <Card style={{ minHeight: "430px" }} className="mt-3 flex-grow-1">
            <Card.Header className="bg-white">
              <strong>TOP 100 RECORDS</strong>
            </Card.Header>
            <Card.Body className="d-flex flex-column">
              {loading ? (
                <Spinner animation="border" role="status">
                  <span className="visually-hidden">Loading...</span>
                </Spinner>
              ) : error ? (
                <p className="text-danger">Error: {error}</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <Table striped hover responsive className="mb-0">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Sub gate name</th>
                        <th>Sub Gate Code</th>
                        <th>Total (No. of Tickets)</th>
                        <th>Status</th>
                        {/* <th>DateTime</th> */}
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.map((item, index) => (
                        <tr key={index}>
                          <td>{index + 1}</td>
                          <td>{item.subgate_name}</td>
                          <td>{item.subgate_id}</td>
                          <td>{item.total_tickets}</td>
                          <td>{item.active ? "Active" : "Inactive"}</td>
                          {/* <td>{new Date(item.dateTime).toLocaleString()}</td> */}
                          <td>
                            <Button
                              variant="primary"
                              className="me-2"
                              onClick={() => handleEdit(item.id)}
                            >
                              <i className="bi bi-pencil-square"></i>
                            </Button>
                            <Button variant="danger"   onClick={() => handleDeletesubGate(item.id)}>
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

      {/* Modal for editing subgate */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Subgate</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedSubgate && (
            <Form>
              <Form.Group className="mb-3" controlId="subgateName">
                <Form.Label>Sub Gate Name</Form.Label>
                <Form.Control
                  type="text"
                  name="subgate_name"
                  value={updatedGateData ? updatedGateData.subgate_name : ""}
                  onChange={handleInputChange}
                  placeholder="Enter Sub Gate Name"
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="subgateCode">
                <Form.Label>Sub Gate Code</Form.Label>
                <Form.Control
                  type="text"
                  name="subgate_id"
                  value={updatedGateData ? updatedGateData.subgate_id : ""}
                  onChange={handleInputChange}
                  placeholder="Enter Sub Gate Code"
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="totalTickets">
                <Form.Label>Total Tickets</Form.Label>
                <Form.Control
                  type="number"
                  name="total_tickets"
                  value={updatedGateData ? updatedGateData.total_tickets : ""}
                  onChange={handleInputChange}
                  placeholder="Enter Total Tickets"
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="active">
  <Form.Label>Status</Form.Label>
  <Form.Select
    name="active"
    value={updatedGateData ? updatedGateData.active.toString() : "true"}
    onChange={handleInputChange}
  >
    <option value="true">Active</option>
    <option value="false">Inactive</option>
  </Form.Select>
</Form.Group>

            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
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

export default Managesubgate;
