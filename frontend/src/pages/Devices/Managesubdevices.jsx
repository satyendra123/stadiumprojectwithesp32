import React, { useEffect, useState } from "react";
import { Container, Row, Col, Table, Breadcrumb, Button, Card, Modal, Form, Alert } from "react-bootstrap";
import axios from "axios";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import Swal from "sweetalert2";
const Managesubdevices = () => {
  const [subDevices, setSubDevices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const token = localStorage.getItem("user-info");
  const API_PATH = process.env.REACT_APP_API_PATH;
 // Function to export data to Excel
 const handleDownloadExcel = () => {
  if (subDevices.length === 0) {
    alert("No data available to download!");
    return;
  }

  const worksheet = XLSX.utils.json_to_sheet(
    subDevices.map(({ id, sub_machine_name, device_sub_machine, sub_device_name,sub_device_ip, active, updated_at }) => ({
      "Device ID": id,
      "Connected Sub Machine": sub_machine_name,
      "Device Sub Machine": device_sub_machine,
      "Sub Device Name": sub_device_name,
      "Sub Device Name": sub_device_ip,
    }))
  );

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "SubDevices");

  const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const data = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });

  saveAs(data, "SubDevices.xlsx");
};
  useEffect(() => {
    const fetchSubDevices = async () => {
      try {
        const response = await axios.get(`${API_PATH}/validation/sub-device`, {
          headers: { Authorization: `Token ${token}` },
        });
        setSubDevices(response.data);
      } catch (error) {
        console.error("Error fetching sub-devices:", error);
      }
    };
    fetchSubDevices();
  }, [token]);

  const handleEditClick = async (id) => {
    try {
      const response = await axios.get(`${API_PATH}/validation/sub-device/${id}`, {
        headers: { Authorization: `Token ${token}` },
      });
      setSelectedDevice(response.data);
      setShowModal(true);
    } catch (error) {
      console.error("Error fetching device details:", error);
    }
  };

  const handleSaveChanges = async () => {
    try {
      await axios.put(
        `${API_PATH}/validation/sub-device/${selectedDevice.id}/`,
        {
          sub_device_name: selectedDevice.sub_device_name,
          active: selectedDevice.active ? "true" : "false",
          device_sub_machine: selectedDevice.device_sub_machine,
          sub_device_ip: selectedDevice.sub_device_ip,

        },
        {
          headers: { Authorization: `Token ${token}` },
        }
      );
  
      setSubDevices((prevSubDevices) =>
        prevSubDevices.map((device) =>
          device.id === selectedDevice.id ? { ...device, ...selectedDevice } : device
        )
      );
  
      setShowModal(false);
  
      Swal.fire({
        title: "Success!",
        text: "Sub-device updated successfully!",
        icon: "success",
        timer: 3000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error saving changes:", error);
      Swal.fire("Error!", "Something went wrong.", "error");
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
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
          await axios.delete(`${API_PATH}/validation/sub-device/${id}/`, {
            headers: { Authorization: `Token ${token}` },
          });
  
          setSubDevices((prevSubDevices) => prevSubDevices.filter((device) => device.id !== id));
  
          Swal.fire("Deleted!", "The sub-device has been deleted.", "success");
        } catch (error) {
          console.error("Error deleting device:", error);
          Swal.fire("Error!", "Something went wrong.", "error");
        }
      }
    });
  };

  return (
    <Container fluid className="p-4">
      {/* Success Alert */}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      <Row className="mb-3">
                 <Col xs={12} lg={8} className="mb-2 mb-lg-0">
                   <h2>Registered Stadium Sub Gates Devices Sections</h2>
                   <p>All registered Stadium SubGates Devices</p>
                 </Col>
                 <Col xs={12} lg={4} className="d-flex justify-content-lg-end align-items-center">
                 <Button variant="primary" onClick={handleDownloadExcel}>
                 Download Excel <i className="bi bi-download"></i>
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
    <Card style={{ height: "100vh" }} className="mt-3">
      <Card.Header>
        <strong>Registered Stadium Sub Devices</strong>
      </Card.Header>
      <Card.Body>
        <div className="table-responsive"> {/* Ensure responsiveness */}
          <Table striped hover bordered className="table-sm">
            <thead className="table-header">
              <tr>
                <th style={{ width: "5%" }}>#</th>
                <th style={{ whiteSpace: "nowrap", width: "20%" }}>Connected Sub Machine</th>
                <th style={{ whiteSpace: "nowrap", width: "20%" }}>SubDevice Name</th>
                <th style={{ whiteSpace: "nowrap", width: "15%" }}>Sub Machine Ip</th>
                <th style={{ whiteSpace: "nowrap", width: "10%" }}>Status</th>
                <th style={{ whiteSpace: "nowrap", width: "20%" }}>Date Time</th>
                <th style={{ width: "10%" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {subDevices.length > 0 ? (
                subDevices.map((device, index) => (
                  <tr key={device.id}>
                    <td>{index + 1}</td>
                    <td>{device.sub_machine_name}</td>
                    <td>{device.sub_device_name}</td>
                    <td>{device.sub_device_ip}</td>

                    <td>{device.active ? "true" : "false"}</td>
                    <td>{new Date(device.updated_at).toLocaleString()}</td>
                    <td>
                      <Button variant="warning" size="sm" className="me-2" onClick={() => handleEditClick(device.id)}>
                        <i className="bi bi-pencil-square"></i>
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleDelete(device.id)}>
                        <i className="bi bi-trash"></i>
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center">No devices found</td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </Card.Body>
    </Card>
  </Col>
</Row>



      {/* Edit Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Sub Device</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedDevice && (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Sub Machine Name</Form.Label>
                <Form.Control
                  type="text"
                  value={selectedDevice.sub_machine_name}
                  onChange={(e) =>
                    setSelectedDevice({ ...selectedDevice, sub_machine_name: e.target.value })
                  }
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Device ID</Form.Label>
                <Form.Control
                  type="text"
                  value={selectedDevice.device_sub_machine}
                  onChange={(e) =>
                    setSelectedDevice({ ...selectedDevice, device_sub_machine: e.target.value })
                  }
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>SubDevice Name</Form.Label>
                <Form.Control
                  type="text"
                  value={selectedDevice.sub_device_name}
                  onChange={(e) =>
                    setSelectedDevice({ ...selectedDevice, sub_device_name: e.target.value })
                  }
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Sub device IP</Form.Label>
                <Form.Control
                  type="text"
                  value={selectedDevice.sub_device_ip}
                  onChange={(e) =>
                    setSelectedDevice({ ...selectedDevice, sub_device_ip: e.target.value })
                  }
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Status</Form.Label>
                <Form.Select
                  value={selectedDevice.active ? "true" : "false"}
                  onChange={(e) =>
                    setSelectedDevice({ ...selectedDevice, active: e.target.value === "true" })
                  }
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </Form.Select>
              </Form.Group>

              <Button variant="primary" onClick={handleSaveChanges}>
                Save Changes
              </Button>
            </Form>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Managesubdevices;
