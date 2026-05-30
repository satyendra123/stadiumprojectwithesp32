import React, { useEffect, useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import Swal from "sweetalert2";

import { Button, Modal, Form } from "react-bootstrap";
import "bootstrap-icons/font/bootstrap-icons.css"; // Import Bootstrap Icons
import * as XLSX from "xlsx"; 
import { saveAs } from "file-saver";// Import XLSX
const ResponsiveTable = () => {
  const [gates, setGates] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedGate, setSelectedGate] = useState(null); // Store the selected gate data
  const [updatedGateData, setUpdatedGateData] = useState({}); // Store the updated gate data
  const token = localStorage.getItem("user-info"); // Assuming the token is stored in localStorage
  const API_PATH = process.env.REACT_APP_API_PATH;
 
  // Function to fetch all gates data
  const fetchData = () => {
    axios
      .get(`${API_PATH}/validation/gate`, {
        headers: {
          Authorization: `Token ${token}`, // Include token in Authorization header
        },
      })
      .then((response) => {
        console.log(response.data); // Log the API response to check the data structure
        setGates(response.data); // Update state with API response data
      })
      .catch((error) => {
        console.error("Error fetching gates data:", error);
      });
  };
    // Export data to Excel
    const exportToExcel = () => {
      // Define only the required columns
      const filteredData = gates.map(({ pavilion_name, gate_name, gate_id, total_tickets}) => ({
        "Connected Pavilion": pavilion_name,
        "Gate Name": gate_name,
        "Gate Code": gate_id,
        "Total Seats": total_tickets,
      }));
    
      const worksheet = XLSX.utils.json_to_sheet(filteredData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Gates Data");
    
      // Convert to a blob and trigger download
      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });
      const excelBlob = new Blob([excelBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(excelBlob, "GatesData.xlsx");
    };
    




  // Function to fetch data for a specific gate by id
  const fetchPavilionDetails = async (id) => {
    if (token) {
      try {
        const response = await axios.get(
          `${API_PATH}/validation/gate/${id}/`,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );
        setSelectedGate(response.data);
        setUpdatedGateData(response.data); // Set the current gate data for updating
        setShowModal(true);
      } catch (error) {
        console.error("Error fetching pavilion details:", error);
      }
    }
  };

  // Handle input change in the modal form
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUpdatedGateData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  // Function to update the gate data
  const handleSaveChanges = async () => {
    if (token && selectedGate) {
      try {
        await axios.put(
          `${API_PATH}/validation/gate/${selectedGate.id}/`,
          updatedGateData,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );
  
        Swal.fire({
          icon: "success",
          title: "Updated Successfully",
          text: "The gate details have been updated!",
          timer: 2000,
          showConfirmButton: false,
        });
  
        fetchData();
        setShowModal(false);
        setSelectedGate(null);
      } catch (error) {
        console.error("Error updating gate data:", error);
        Swal.fire({
          icon: "error",
          title: "Update Failed",
          text: "Something went wrong!",
        });
      }
    }
  };
  

  // Function to delete a gate
  const handleDeleteGate = async (id) => {
    if (token) {
      Swal.fire({
        title: "Are you sure?",
        text: "You won’t be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, delete it!",
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await axios.delete(`${API_PATH}/validation/gate/${id}/`, {
              headers: {
                Authorization: `Token ${token}`,
              },
            });
  
            Swal.fire({
              icon: "success",
              title: "Deleted!",
              text: "The gate has been deleted.",
              timer: 2000,
              showConfirmButton: false,
            });
  
            fetchData();
          } catch (error) {
            console.error("Error deleting gate:", error);
            Swal.fire({
              icon: "error",
              title: "Deletion Failed",
              text: "Something went wrong!",
            });
          }
        }
      });
    }
  };
  

  useEffect(() => {
    // Fetch data immediately on component mount
    fetchData();

    // Set interval to fetch data every 1 second
   

    // Clear interval on component unmount
   
  }, []);

  // Close the modal
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedGate(null); // Reset selected gate data
  };

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
        <div className="d-flex justify-content-between align-items-center">
          <h3 className="my-4">Registered Stadium Pavilion Gates</h3>
          <Button variant="success" className="mt-1" onClick={exportToExcel}>
            <i className="bi bi-file-earmark-excel me-2"></i> Download Excel
          </Button>
        </div>

          <h6>All registered Stadium Pavilion Gates</h6>
          <div
            style={{ maxHeight: "400px", overflowY: "auto" }}
            className="table-responsive"
          >
            <div className="table-wrapper">
              <table className="table table-striped table-bordered text-center">
                <thead className="thead-dark">
                  <tr>
                    <th>#</th>
                    <th>Connected Pavilion</th>
                    <th>Gate Name</th>
                    <th>Gate Code</th>
                    <th>Total (No. of Seats)</th>
                    <th>Status</th>
                    <th>DateTime</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {gates.map((gate, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{gate.pavilion_name}</td>
                      <td>{gate.gate_name}</td>
                      <td>{gate.gate_id}</td>
                      <td>{gate.total_tickets}</td>
                      <td>{gate.active ? "Active" : "Inactive"}</td>
                      <td>{new Date(gate.updated_at).toLocaleString()}</td>
                      <td>
                        <Button
                          variant="primary"
                          className="me-2"
                          onClick={() => fetchPavilionDetails(gate.id)}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => handleDeleteGate(gate.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for editing gate data */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Gate</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedGate && (
            
            <Form>
              <Form.Group controlId="formGateName">
                <Form.Label>Pavilion Name</Form.Label>
                <Form.Control
                  type="text"
                  name="pavilion_name"
                  value={updatedGateData.pavilion_name || ""}
                  onChange={handleInputChange}
                />
              </Form.Group>
              <Form.Group controlId="formGateName">
                <Form.Label>Gate Name</Form.Label>
                <Form.Control
                  type="text"
                  name="gate_name"
                  value={updatedGateData.gate_name || ""}
                  onChange={handleInputChange}
                />
              </Form.Group>

              <Form.Group controlId="formGateCode">
                <Form.Label>Gate Code</Form.Label>
                <Form.Control
                  type="text"
                  name="gate_id"
                  value={updatedGateData.gate_id || ""}
                  onChange={handleInputChange}
                />
              </Form.Group>

              <Form.Group controlId="formSeats">
                <Form.Label>Total Seats</Form.Label>
                <Form.Control
                  type="number"
                  name="total_tickets"
                  value={updatedGateData.total_tickets || ""}
                  onChange={handleInputChange}
                />
              </Form.Group>

              <Form.Group controlId="formStatus">
                <Form.Label>Status</Form.Label>
                <Form.Check
                  type="checkbox"
                  label="Active"
                  checked={updatedGateData.active}
                  onChange={(e) =>
                    setUpdatedGateData({
                      ...updatedGateData,
                      active: e.target.checked,
                    })
                  }
                />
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
    </div>
  );
};

export default ResponsiveTable;
