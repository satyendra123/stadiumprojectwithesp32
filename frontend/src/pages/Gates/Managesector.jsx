import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Container,
  Row,
  Col,
  Table,
  Button,
  Modal,
  Form,
  Alert,
} from 'react-bootstrap';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
const Managesector = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);

  const API_PATH = process.env.REACT_APP_API_PATH;
  const [subGates, setSubGates] = useState([]);

  useEffect(() => {
    axios.get("http://192.168.1.31:8000/validation/subgate")
      .then((response) => {
        setSubGates(response.data);
      })
      .catch((error) => {
        console.error("Error fetching sub gates:", error);
      });
  }, [showModal]);
  // Fetch all records
  useEffect(() => {
    const fetchSectors = async () => {
      const token = localStorage.getItem('user-info');
      try {
        const response = await axios.get(`${API_PATH}/validation/sector`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
        });
        setRecords(response.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSectors();
  }, [API_PATH]);
  
  const handleDownloadExcel = () => {
    if (records.length === 0) {
      alert("No data available to download.");
      return;
    }
  
    // Convert data to worksheet
    const worksheet = XLSX.utils.json_to_sheet(records.map((record, index) => ({
      "#": index + 1,
      "Gate": record.sector_gate_name,
      "Sub Gate": record.sector_sub_gate_name,
      "Stand Name": record.stand_name,
      "Sector Code": record.sector_code,
      "Total Capacity": record.capacity,
    })));
  
    // Create a workbook and add the worksheet
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sectors");
  
    // Write the file and trigger download
    XLSX.writeFile(workbook, "Sectors_Data.xlsx");
  };
  




  // Fetch specific data for editing
  const handleEdit = async (id) => {
    const token = localStorage.getItem('user-info');
    try {
      const response = await axios.get(`${API_PATH}/validation/sector/${id}`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
      });
      setSelectedRecord(response.data);
      setShowModal(true);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  // Update the specific data
  const handleUpdate = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('user-info');
    try {
      await axios.put(
        `${API_PATH}/validation/sector/${selectedRecord.id}/`,
        selectedRecord,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
        }
      );
      setShowModal(false);
      setRecords((prevRecords) =>
        prevRecords.map((record) =>
          record.id === selectedRecord.id ? selectedRecord : record
        )
      );
      Swal.fire(
        'Updated!',
        'Sector updated successfully.',
        'success'
      );
    } catch (err) {
      Swal.fire(
        'Error!',
        err.response?.data?.message || err.message,
        'error'
      );
    }
  };
  

  // Open delete confirmation dialog
  const handleDeleteClick = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You won\'t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    });
  
    if (result.isConfirmed) {
      handleDelete(id);
    }
  };
  
  const handleDelete = async (id) => {
    const token = localStorage.getItem('user-info');
    try {
      await axios.delete(`${API_PATH}/validation/sector/${id}`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
      });
      setRecords(records.filter((record) => record.id !== id));
      Swal.fire(
        'Deleted!',
        'Sector has been deleted.',
        'success'
      );
    } catch (err) {
      Swal.fire(
        'Error!',
        err.response?.data?.message || err.message,
        'error'
      );
    }
  };
  

  if (loading) {
    return <p>Loading...</p>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  return (
    <Container>
      <Row className="mb-3">
         <div className="d-flex justify-content-between align-items-center">
                   <h3 className="my-4">Registered Stadium Pavilion Gates</h3>
                   <Button variant="success" className="mt-2" onClick={handleDownloadExcel}>
                     <i className="bi bi-file-earmark-excel me-2"></i> Download Excel
                   </Button>
                   </div>
                  </Row>
                 <Row>
           <Col xs={12}>
           <div style={{ overflowX: "auto", overflowY: "auto", maxHeight: "500px" }}>
          <Table striped bordered hover responsive>
          <thead className='text-center'>
          <tr>
             <th>#</th>
             <th>Gate</th>
             <th style={{ minWidth: "150px" }}>Sub Gate</th>
           <th>Stand Name</th>
           <th style={{ minWidth: "120px" }}>Sector Code</th>
           <th style={{ minWidth: "130px" }}>Total Capacity</th>
             <th>Status</th>
             <th>DateTime</th>
             <th>Actions</th>
           </tr>
    </thead>
    <tbody className='text-center'>
      {records.map((record, index) => (
        <tr key={record.id}>
          <td>{index + 1}</td>
          <td>{record.sector_gate_name}</td>
          <td>{record.sector_sub_gate_name}</td>
          <td>{record.stand_name}</td>
          <td>{record.sector_code}</td>
          <td>{record.capacity}</td>
          <td>{record.active ? "true" : "false"}</td>
          <td>{record.updated_at}</td>
          <td style={{ whiteSpace: "nowrap" }}>
            <Button variant="success" size="sm" onClick={() => handleEdit(record.id)}>
              <i className="bi bi-pencil-square"></i>
            </Button>{' '}
            <Button variant="danger" size="sm" onClick={() => handleDeleteClick(record.id)}>
              <i className="bi bi-trash"></i>
            </Button>
          </td>
        </tr>
      ))}
    </tbody>
  </Table>
</div>


</Col>
      </Row>

      {/* Edit Modal */}
     {/* Edit Modal */}
     <Modal show={showModal} onHide={() => setShowModal(false)}>
  <Modal.Header closeButton>
    <Modal.Title>Edit Sector</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    {selectedRecord && (
      <Form onSubmit={handleUpdate}>
        <Form.Group className="mb-3">
          <Form.Label>Gate</Form.Label>
          <Form.Control
            type="text"
            name="sector_gate_name "
            value={selectedRecord.sector_gate_name || ''}
            onChange={(e) =>
              setSelectedRecord((prev) => ({
                ...prev,
                sector_gate_name: e.target.value,
              }))
            }
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Sub Gate</Form.Label>
          <Form.Control
            type="text"
            name="sector_sub_gate_name"
            value={selectedRecord.sector_sub_gate_name || ''}
            onChange={(e) =>
              setSelectedRecord((prev) => ({
                ...prev,
                sector_sub_gate_name: e.target.value,
              }))
            }
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Stand Name</Form.Label>
          <Form.Control
            type="text"
            name="stand_name"
            value={selectedRecord.stand_name || ''}
            onChange={(e) =>
              setSelectedRecord((prev) => ({
                ...prev,
                stand_name: e.target.value,
              }))
            }
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Sector Code</Form.Label>
          <Form.Control
            type="text"
            name="sector_code"
            value={selectedRecord.sector_code || ''}
            onChange={(e) =>
              setSelectedRecord((prev) => ({
                ...prev,
                sector_code: e.target.value,
              }))
            }
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Total Capacity</Form.Label>
          <Form.Control
            type="number"
            name="capacity"
            value={selectedRecord.capacity || ''}
            onChange={(e) =>
              setSelectedRecord((prev) => ({
                ...prev,
                capacity: e.target.value,
              }))
            }
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Status</Form.Label>
          <Form.Select
            value={selectedRecord.active ? 'true' : 'false'}
            onChange={(e) =>
              setSelectedRecord((prev) => ({
                ...prev,
                active: e.target.value === 'true',
              }))
            }
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </Form.Select>
        </Form.Group>

        <Button variant="primary" type="submit">
          Update
        </Button>
      </Form>
    )}
  </Modal.Body>
</Modal>



      {/* Delete Confirmation Modal */}
      <Modal
        show={showDeleteConfirm}
        onHide={() => setShowDeleteConfirm(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this sector?
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowDeleteConfirm(false)}
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Success Message */}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}
    </Container>
  );
};

export default Managesector;
