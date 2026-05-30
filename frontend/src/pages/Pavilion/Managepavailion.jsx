import React, { useEffect, useState } from "react";
import { Table, Button, Row, Col, Modal, Form } from "react-bootstrap";
import axios from "axios";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import Swal from "sweetalert2";
const Managepavilion = () => {
  const [loading, setLoading] = useState(false);  // New loading state
  const [error, setError] = useState("");  // New error state
  const [pavilions, setPavilions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedPavilion, setSelectedPavilion] = useState({
    id: "",
    name: "",
    number_of_gates: "",
    active: true,
  });

  const API_PATH = process.env.REACT_APP_API_PATH;

  // Fetch pavilions with token
  const downloadExcel = () => {
    if (pavilions.length === 0) {
      alert("No data available to export.");
      return;
    }
  
    const worksheet = XLSX.utils.json_to_sheet(pavilions);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Pavilions");
  
    // Generate and download Excel file
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  
    saveAs(data, "Pavilions.xlsx");
  };
  const fetchPavilions = async () => {
    const token = localStorage.getItem("user-info");
    if (token) {
      try {
        const response = await axios.get(`${API_PATH}/validation/pavilion`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });
        setPavilions(response.data);
      } catch (error) {
        console.error("Error fetching pavilions:", error);
      }
    } else {
      console.log("No token found, please log in.");
    }
  };

  useEffect(() => {
    fetchPavilions();
  }, []);

  // Fetch pavilion details for editing
  const fetchPavilionDetails = async (id) => {
    const token = localStorage.getItem("user-info");
    if (token) {
      try {
        const response = await axios.get(`${API_PATH}/validation/pavilion/${id}/`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });
        setSelectedPavilion(response.data);
        setShowModal(true);
      } catch (error) {
        console.error("Error fetching pavilion details:", error);
      }
    }
  };

  // Handle pavilion deletion
  const handleDelete = async (id) => {
    const token = localStorage.getItem("user-info");
  
    if (!token) {
      Swal.fire({
        icon: "error",
        title: "Unauthorized",
        text: "User token not found. Please log in again.",
      });
      return;
    }
  
    const confirmDelete = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });
  
    if (confirmDelete.isConfirmed) {
      try {
        const response = await axios.delete(`${API_PATH}/validation/pavilion/${id}/`, {
          headers: { Authorization: `Token ${token}` },
        });
  
        if (response.status === 200 || response.status === 204) {
          Swal.fire("Deleted!", "The pavilion has been deleted.", "success");
          setPavilions((prevPavilions) => prevPavilions.filter((pavilion) => pavilion.id !== id));
        } else {
          Swal.fire("Error!", "Unexpected response from server.", "error");
        }
      } catch (error) {
        console.error("Error deleting pavilion:", error);
        Swal.fire("Error!", "Failed to delete the pavilion.", "error");
      }
    }
  };
  

  // Handle update pavilion
  const handleUpdate = async () => {
    const token = localStorage.getItem("user-info");
    if (token) {
      setLoading(true); // Start loading
      setError(""); // Clear previous errors
      const updatedPavilion = { ...selectedPavilion }; // Copy the pavilion data
  
      try {
        // Send the update request
        const response = await axios.put(
          `${API_PATH}/validation/pavilion/${selectedPavilion.id}/`,
          updatedPavilion,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );
  
        if (response.status === 200) {
          // Show SweetAlert success message
          Swal.fire({
            icon: "success",
            title: "Success!",
            text: "Pavilion updated successfully.",
            timer: 2000,
            showConfirmButton: false,
          });
  
          // Close modal
          setShowModal(false);
  
          // Update UI
          setPavilions((prevPavilions) =>
            prevPavilions.map((pavilion) =>
              pavilion.id === selectedPavilion.id
                ? { ...pavilion, ...updatedPavilion }
                : pavilion
            )
          );
        }
      } catch (error) {
        console.error("Error updating pavilion:", error);
        setError("Failed to update pavilion. Please try again.");
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to update pavilion. Please try again.",
        });
      } finally {
        setLoading(false); // Stop loading
      }
    }
  };

  return (
    <div className="container-fluid mt-4">
      <Row className="mb-3">
        <Col xs={12} md={8} className="d-flex align-items-center">
          <h3>Registered Stadium Pavilions Sections</h3>
        </Col>
        <Col xs={12} md={4} className="d-flex justify-content-md-end justify-content-start">
        <Button variant="primary" className="border" onClick={downloadExcel}>
         <i className="bi bi-file-earmark-arrow-down"></i> Excel
        </Button>

        </Col>
      </Row>
      <Row className="mb-3">
        <Col xs={12}>
          <p className="text-muted">All registered Stadium Pavilions</p>
        </Col>
      </Row>
      <Row>
        <Col xs={12}>
          <div className="card p-4">
            <h5>REGISTERED STADIUM PAVILIONS</h5>
            <Row className="mb-3">
              <Col style={{ display: "flex", gap: "20px" }} xs={12} md={6}>
                <p className="text-danger">Total Pavilions: 6,</p>
                <p className="text-success">Total Connected Gates: 24</p>
              </Col>
            </Row>
            <div style={{ maxHeight: "400px", overflowY: "auto" }}>
              <Table striped bordered hover responsive>
                <thead style={{ textAlign: "center" }}>
                  <tr>
                    <th>#</th>
                    <th>Block Name</th>
                    <th>Total Connected Gates</th>
                    <th>Status</th>
                    <th>Capacity</th>
                    <th>DateTime</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody style={{ textAlign: "center" }}>
                  {pavilions.map((pavilion) => (
                    <tr key={pavilion.id}>
                      <td>{pavilion.id}</td>
                      <td>{pavilion.name}</td>
                      <td>{pavilion.number_of_gates}</td>
                      
                      <td>{pavilion.active ? "Active" : "Inactive"}</td>
                      <td>{pavilion.capacity}</td>
                      <td>{new Date(pavilion.created_at).toLocaleString()}</td>
                      <td>
                        <Button variant="primary" className="me-2" onClick={() => fetchPavilionDetails(pavilion.id)}>
                          <i className="bi bi-pencil-square"></i>
                        </Button>
                        <Button variant="danger" onClick={() => handleDelete(pavilion.id)}>
                          <i className="bi bi-trash"></i>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </div>
        </Col>
      </Row>

      {/* Modal for Editing Pavilion */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Pavilion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group controlId="pavilionName">
              <Form.Label>Block Name</Form.Label>
              <Form.Control
                type="text"
                value={selectedPavilion.name}
                onChange={(e) => setSelectedPavilion({ ...selectedPavilion, name: e.target.value })}
              />
            </Form.Group>

            <Form.Group controlId="pavilionGates">
              <Form.Label>Total Connected Gates</Form.Label>
              <Form.Control
                type="number"
                value={selectedPavilion.number_of_gates}
                onChange={(e) => setSelectedPavilion({ ...selectedPavilion, number_of_gates: e.target.value })}
              />
            </Form.Group>

            <Form.Group controlId="pavilionStatus">
              <Form.Label>Status</Form.Label>
              <Form.Check
                type="checkbox"
                label="Active"
                checked={selectedPavilion.active}
                onChange={(e) => setSelectedPavilion({ ...selectedPavilion, active: e.target.checked })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={handleUpdate}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Managepavilion;
