import React, { useEffect, useState } from "react";
import axios from "axios";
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
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import Swal from "sweetalert2";
const Managedevices = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [editData, setEditData] = useState({
    machine_name: "",
    device_machine: "",
    device_ip: "",
    device_name: "",
    active: false,
  });
  const API_PATH = process.env.REACT_APP_API_PATH;
  const handleDownloadExcel = () => {
    if (devices.length === 0) {
      alert("No data available to export");
      return;
    }
  
    // Convert devices array to JSON format
    const filteredData = devices.map(({ id, machine_name, device_name, device_ip, active, updated_at }) => ({
      "Device ID": id,
      "Connected Pavilion (Gate)": machine_name,
      "Device Name": device_name,
      "Machine IP": device_ip,
    }));
  
    // Convert JSON to worksheet
    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Devices");
  
    // Convert to Excel buffer
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const excelBlob = new Blob([excelBuffer], { type: "application/octet-stream" });
  
    // Trigger download
    saveAs(excelBlob, "Devices.xlsx");
  };
  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    const token = localStorage.getItem("user-info");

    if (token) {
      try {
        const response = await axios.get(`${API_PATH}/validation/device`, {
          headers: { Authorization: `Token ${token}` },
        });
        setDevices(response.data);
      } catch (error) {
        setError("Error fetching data");
      } finally {
        setLoading(false);
      }
    } else {
      setError("No token found");
      setLoading(false);
    }
  };

  
  // Fetch Device Details for Editing
  const handleEdit = async (id) => {
    const token = localStorage.getItem("user-info");

    try {
      const response = await axios.get(`${API_PATH}/validation/device/${id}/`, {
        headers: { Authorization: `Token ${token}` },
      });
      setSelectedDevice(response.data);
      setEditData({
        machine_name: response.data.machine_name,
        device_machine: response.data.device_machine,
        device_ip: response.data.device_ip,
        device_name: response.data.device_name,
        active: response.data.active,
      });
      setShowModal(true);
    } catch (error) {
      alert("Error fetching device details");
    }
  };

  // Update Device (PUT request)
  const handleUpdateDevice = async () => {
    const token = localStorage.getItem("user-info");
  
    try {
      await axios.put(`${API_PATH}/validation/device/${selectedDevice.id}/`, editData, {
        headers: { Authorization: `Token ${token}` },
      });
  
      setDevices(devices.map((device) => (device.id === selectedDevice.id ? { ...device, ...editData } : device)));
  
      Swal.fire("Success", "Device successfully updated", "success");
      setShowModal(false);
    } catch (error) {
      Swal.fire("Error", "Error updating device", "error");
    }
  };
  

  // Delete Function
  const handleDelete = async (id) => {
    const token = localStorage.getItem("user-info");
  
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
          await axios.delete(`${API_PATH}/validation/device/${id}/`, {
            headers: { Authorization: `Token ${token}` },
          });
  
          setDevices(devices.filter((device) => device.id !== id));
  
          Swal.fire("Deleted!", "Device has been deleted.", "success");
        } catch (error) {
          Swal.fire("Error", "Error deleting device", "error");
        }
      }
    });
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <Container fluid className="p-4">
      <Row className="mb-3">
        <Col xs={12} lg={8} className="mb-2 mb-lg-0">
          <h2>Registered Stadium Gates Devices Sections</h2>
          <p>All registered Stadium Gates Devices</p>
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

      <Row className="flex-grow-1">
  <Col xs={12}>
    <Card style={{ height: "100vh" }} className="mt-3 flex-grow-1">
      <Card.Header className="bg-white">
        <strong>Registered Stadium Gates Devices</strong>
      </Card.Header>
      <Card.Body className="d-flex flex-column">
        <div style={{ flexGrow: 1, overflowX: "auto", minWidth: "100%" }}>
          <Table className="table-responsive" style={{ width: "100%" }}>
            <thead>
              <tr>
                <th>#</th>
                <th>Connected Pavilion (Gate)</th>
                {/* <th>Device Id</th> */}
                <th>Device Id/Name</th>
                <th>Device IP</th>
                <th>Status</th>
                <th>Date Time</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {devices.map((device, index) => (
                <tr key={device.id}>
                  <td>{index + 1}</td>
                  <td>{device.machine_name}</td>
                  {/* <td>{device.id}</td> */}
                  <td>{device.device_name}</td>
                  <td>{device.device_ip}</td>
                  <td>{device.active ? "active" : "inactive"}</td>
                  <td>{device.updated_at}</td>
                  <td className="d-inline-flex gap-2">
                <Button variant="primary" onClick={() => handleEdit(device.id)}>
                  <i className="bi bi-pencil-square"></i>
                </Button>
                <Button variant="danger" onClick={() => handleDelete(device.id)}>
                  <i className="bi bi-trash"></i>
                </Button>
              </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card.Body>
    </Card>
  </Col>
</Row>


      {/* Modal for Editing */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Device</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedDevice && (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Connected Pavilion (Gate)</Form.Label>
                <Form.Control type="text" value={editData.machine_name} onChange={(e) => setEditData({ ...editData, machine_name: e.target.value })} />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Device IP</Form.Label>
                <Form.Control type="text" value={editData.device_ip} onChange={(e) => setEditData({ ...editData, device_ip: e.target.value })} />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Device Name</Form.Label>
                <Form.Control type="text" value={editData.device_name} onChange={(e) => setEditData({ ...editData, device_name: e.target.value })} />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Status</Form.Label>
                <Form.Select value={editData.active} onChange={(e) => setEditData({ ...editData, active: e.target.value === "true" })}>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </Form.Select>
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button>
          <Button variant="primary" onClick={handleUpdateDevice}>Save Changes</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Managedevices;
