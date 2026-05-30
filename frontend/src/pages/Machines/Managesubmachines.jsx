import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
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
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const Managesubmachines = () => {
  const [submachineRecords, setSubmachineRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSubmachine, setSelectedSubmachine] = useState(null);
  const [editData, setEditData] = useState({ name: "", active: false });
  const token = localStorage.getItem("user-info");
  const API_PATH = process.env.REACT_APP_API_PATH;
  const handleDownloadExcel = () => {
    // Ensure only 'sub_gate_name' and 'name' are included
    const filteredData = submachineRecords.map((record) => ({
      sub_gate_name: record.sub_gate_name,
      name: record.name,
    }));
  
    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "SubMachines");
  
    // Convert to Excel file and trigger download
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const excelBlob = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(excelBlob, "SubMachines.xlsx");
  };
  
  
  useEffect(() => {
    if (!token) {
      console.error("No token found! Please login.");
      return;
    }

    // Fetch submachine records
    axios
      .get(`${API_PATH}/validation/submachine`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      })
      .then((response) => {
        setSubmachineRecords(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching submachine data:", error);
        setLoading(false);
      });
  }, [token]);

  // Handle edit button click
  const handleEditClick = (id) => {
    axios
      .get(`${API_PATH}/validation/submachine/${id}`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      })
      .then((response) => {
        setSelectedSubmachine(response.data);
        setEditData({
          sub_gate_name: response.data.sub_gate_name,
          name: response.data.name,
          active: response.data.active,
        });
        setShowEditModal(true);
      })
      .catch((error) => {
        console.error("Error fetching specific submachine data:", error);
      });
  };

  // Handle modal close
  const handleCloseModal = () => setShowEditModal(false);

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditData({
      ...editData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // Handle delete button click
  const handleDeleteClick = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .delete(`${API_PATH}/validation/submachine/${id}`, {
            headers: {
              Authorization: `Token ${token}`,
            },
          })
          .then(() => {
            setSubmachineRecords(submachineRecords.filter((record) => record.id !== id));
            Swal.fire("Deleted!", "Submachine has been deleted.", "success");
          })
          .catch(() => {
            Swal.fire("Error!", "Failed to delete submachine.", "error");
          });
      }
    });
  };

  // Handle submit form to update submachine record
  const handleSubmit = (e) => {
    e.preventDefault();
  
    const updatedData = {
      sub_gate_name: editData.sub_gate_name,
      name: editData.name,
      active: editData.active,
    };
  
    axios
      .put(`${API_PATH}/validation/submachine/${selectedSubmachine.id}/`, updatedData, {
        headers: {
          Authorization: `Token ${token}`,
        },
      })
      .then(() => {
        setSubmachineRecords(
          submachineRecords.map((record) =>
            record.id === selectedSubmachine.id ? { ...record, ...updatedData } : record
          )
        );
        Swal.fire("Updated!", "Submachine updated successfully.", "success");
        setShowEditModal(false);
      })
      .catch(() => {
        Swal.fire("Error!", "Failed to update submachine.", "error");
      });
  };

  return (
    <Container fluid className="p-4" style={{ minHeight: "100vh" }}>
      <Row className="mb-3">
        <Col xs={12} lg={8} className="mb-2 mb-lg-0">
          <h3>Registered Stadium Pavilion Gates Sub Machines Sections</h3>
          <p>All registered Stadium Pavilion Gates Sub Machines (Turnstile)</p>
        </Col>
        <Col
          xs={12}
          lg={4}
          className="d-flex justify-content-lg-end align-items-center"
        >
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
          <Card style={{ height: "430px" }} className="mt-3 flex-grow-1">
            <Card.Header className="bg-white">
              <div className="d-flex">
                <strong>
                  Registered Stadium Pavilion Sub Gates Machines (Full Height
                  Turnstile)
                </strong>
              </div>
            </Card.Header>
            <Card.Body className="d-flex flex-column">
              {loading ? (
                <Spinner animation="border" className="align-self-center" />
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <Table striped hover responsive className="mb-0">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Sub Gate Name</th>
                        <th>Sub Machine Name</th>
                        <th>Status</th>
                        <th>Date Time</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {submachineRecords.length > 0 ? (
                        submachineRecords.map((record, index) => (
                          <tr key={index}>
                            <td>{index + 1}</td>
                            <td>{record.sub_gate_name}</td>
                            <td>{record.name}</td>
                            <td>{record.active ? "Active" : "Inactive"}</td>
                            <td>{record.updated_at}</td>
                            <td>
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => handleEditClick(record.id)}
                                className="me-2"
                              >
                                <FaEdit />
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleDeleteClick(record.id)}
                              >
                                <FaTrashAlt />
                              </Button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="text-center">
                            No records found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Edit Modal */}
      <Modal show={showEditModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Sub Machine</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group controlId="formSubMachineName">
              <Form.Label>Sub Gate Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter sub gate name"
                name="sub_gate_name"
                value={editData.sub_gate_name}
                onChange={handleInputChange}
              />
            </Form.Group>
            <Form.Group controlId="formSubMachineName">
              <Form.Label>Sub Machine Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter sub machine name"
                name="name"
                value={editData.name}
                onChange={handleInputChange}
              />
            </Form.Group>

            <Form.Group controlId="formSubMachineStatus">
              <Form.Check
                type="checkbox"
                label="Active"
                name="active"
                checked={editData.active}
                onChange={handleInputChange}
              />
            </Form.Group>

            <Button variant="primary" type="submit">
              Save Changes
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Managesubmachines;
