import React, { useEffect, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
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
import { FaEdit, FaTrash } from "react-icons/fa";
const Manage_Accred_sectors = () => {
  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedSector, setSelectedSector] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    sector_code: "",
    gate_sectors: [],
    subgate_sectors: [],
    active: false,
  });

  const token = localStorage.getItem("user-info");

  useEffect(() => {
    axios
      .get("http://192.168.8.100:8080/validation/accred-sector/", {
        headers: { Authorization: `Token ${token}` },
      })
      .then((response) => {
        setData(Array.isArray(response.data) ? response.data : [response.data]);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, [token]);

  const handleUpdate = (id) => {
    axios
      .get(`http://192.168.8.100:8080/validation/accred-sector/${id}/`, {
        headers: { Authorization: `Token ${token}` },
      })
      .then((response) => {
        setSelectedSector(id);
        setFormData(response.data);
        setShowModal(true);
      })
      .catch((error) => console.error("Error fetching sector details:", error));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
  
    setFormData((prevData) => ({
      ...prevData,
      [name]:
        name === "gate_sectors" || name === "subgate_sectors"
          ? value.split(",").map((item) => item.trim()) // Convert back to array
          : type === "checkbox"
          ? checked
          : value,
    }));
  };
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      data.map((sector, index) => ({
        "#": index + 1,
        "Name": sector.name,
        "Sector Code": sector.sector_code,
        "Gate Sector ID": sector.gate_sectors?.join(", ") || "N/A",
        "Sub Gate Sector ID": sector.subgate_sectors?.join(", ") || "N/A",
        "Status": sector.active ? "Active" : "Inactive",
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Accreditation Sectors");
    XLSX.writeFile(workbook, "Accreditation_Sectors.xlsx");
  };

  const handleSubmit = () => {
    axios
      .put(
        `http://192.168.8.100:8080/validation/accred-sector/${selectedSector}/`,
        {
          name: formData.name,
          sector_code: formData.sector_code,
          gate_sectors: formData.gate_sectors, // Ensure array format
          subgate_sectors: formData.subgate_sectors, // Ensure array format
          active: formData.active
        },
        {
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
          },
        }
      )
      .then((response) => {
        console.log("Update Successful:", response.data);
        alert("Sector updated successfully!"); // ✅ Alert for success
        setShowModal(false);
        setData((prevData) =>
          prevData.map((sector) =>
            sector.id === selectedSector ? response.data : sector
          )
        ); // Update local state
      })
      .catch((error) => {
        console.error("Error updating sector:", error.response?.data || error.message);
        alert("Failed to update sector. Please try again!"); // ❌ Alert for error
      });
  };

  const handleDelete = (id) => {
    console.log("Deleting sector with ID:", id); // Log the ID here
    if (window.confirm("Are you sure you want to delete this sector?")) {
      axios
        .delete(`http://192.168.8.100:8080/validation/accred-sector/${id}`, {
          headers: { Authorization: `Token ${token}` },
        })
        .then((response) => {
          console.log("Sector deleted:", response.data);
          alert("Sector deleted successfully!"); // ✅ Alert for success
          setData((prevData) => prevData.filter((sector) => sector.id !== id)); // Update local state
        })
        .catch((error) => {
          console.error("Error deleting sector:", error.response?.data || error.message);
          alert("Failed to delete sector. Please try again!"); // ❌ Alert for error
        });
    }
  };
  
  
  
  

  return (
    <Container fluid className="p-4">
      <Row className="mb-3">
        <Col xs={12} lg={8}>
          <h2>Registered Accreditation Sector</h2>
        </Col>
        <Col xs={12} lg={4} className="d-flex justify-content-lg-end">
        <Button variant="primary" onClick={exportToExcel}>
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

      <Row>
        <Col xs={12}>
          <Card className="mt-3">
            <Card.Header className="bg-white d-flex">
              <strong>Registered Accreditation Sectors</strong>
              <Button
                style={{ marginLeft: "10px", backgroundColor: "#198754" }}
                variant="secondary"
              >
                CONNECT GATE (ACCREDITATION SECTORS)
              </Button>
            </Card.Header>
            <Card.Body style={{ minHeight: "800px" }}>
            <div style={{ overflowX: "auto", overflowY: "auto", maxHeight: "740px" }}>
              <Table striped hover responsive>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Sector Code</th>
                    <th>Gate Sector ID</th>
                    <th>Sub Gate Sector ID</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.length > 0 ? (
                    data.map((sector, index) => (
                      <tr key={sector.id || index}>
                        <td>{index + 1}</td>
                        <td>{sector.name}</td>
                        <td>{sector.sector_code}</td>
                        <td>{sector.gate_sectors?.join(", ") || "N/A"}</td>
                        <td>{sector.subgate_sectors?.join(", ") || "N/A"}</td>
                        <td>{sector.active ? "true" : "false"}</td>
                        <td>
                     <Button
                       variant="warning"
                       size="sm"
                       onClick={() => handleUpdate(sector.id)}
                     >
                      <FaEdit />
                     </Button>
                     <Button
                       variant="danger"
                       size="sm"
                       className="ml-2"
                       onClick={() => handleDelete(sector.id)}
                     >
                       <FaTrash /> {/* Trash icon */}
                     </Button>
                   </td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="text-center">
                        No accreditation sectors found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Update Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Update Accreditation Sector</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Sector Code</Form.Label>
              <Form.Control
                type="text"
                name="sector_code"
                value={formData.sector_code}
                onChange={handleChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Gate Sector ID</Form.Label>
              <Form.Control
                type="text"
                name="gate_sectors"
                value={formData.gate_sectors.join(", ")}
                onChange={handleChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Sub Gate Sector ID</Form.Label>
              <Form.Control
                type="text"
                name="subgate_sectors"
                value={formData.subgate_sectors.join(", ")}
                onChange={handleChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Active"
                name="active"
                checked={formData.active}
                onChange={handleChange}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="success" onClick={handleSubmit}>
            Update
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Manage_Accred_sectors;
