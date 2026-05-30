import React, { useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import Housyspng from "./DashboardImg/Housys.png"
import Swal from "sweetalert2";
import "./Header.css";
const Header = () => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    stadium_name: "",
    issuer_code: "",
    location_code: "",
    discount_code: "",
    ticket_type: ""
  });
  const [errors, setErrors] = useState({});
  const API_PATH = process.env.REACT_APP_API_PATH;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const validate = () => {
    let newErrors = {};
    if (!formData.stadium_name) newErrors.stadium_name = "Stadium Name is required";
    if (!formData.issuer_code) newErrors.issuer_code = "Issuer ID is required";
    if (!formData.location_code) newErrors.location_code = "Location Code is required";
    if (!formData.discount_code) newErrors.discount_code = "Discount Code is required";
    if (!formData.ticket_type) newErrors.ticket_type = "Ticket Type is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
  
    try {
      const response = await axios.post(`${API_PATH}/stadium`, formData);
      
      // Show success alert
      Swal.fire({
        title: "Success!",
        text: "Form submitted successfully!",
        icon: "success",
        confirmButtonText: "OK",
      });
  
      console.log(response.data);
      setShowForm(false);
      setFormData({
        stadium_name: "",
        issuer_code: "",
        location_code: "",
        discount_code: "",
        ticket_type: "",
      });
    } catch (error) {
      // Show error alert
      Swal.fire({
        title: "Error!",
        text: "Error submitting form. Please try again.",
        icon: "error",
        confirmButtonText: "OK",
      });
  
      console.error("Error submitting form:", error);
    }
  };
  
  return (
    <div className="container-fluid">
      <div className="row">
        <div  className="adminprofile" style={{ height: "12vh", backgroundColor: "#FFFFFF"}}>
          <div className="d-flex justify-content-between align-items-center mt-3 px-3">
            <h4 className="adminlogo">Welcome back, New PCA Stadium - Ticketing System</h4>
            <div className="dropdown d-flex align-items-center">
            <button style={{ marginRight:"15px"}} className="btn btn-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                Admin Profile 
              </button>
              <img className="adminlogo1" src={Housyspng} alt="Admin" style={{ height: "40px", width: "50px", objectFit: "cover"}} />
              <ul className="dropdown-menu dropdown-menu-end">
                <li><button className="dropdown-item" onClick={() => setShowForm(true)}>View Profile</button></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div className="row mt-3 searchticketnumber">
        <div className="col">
          <input type="text" className="form-control" placeholder="Search Ticket Number" />
        </div>
        <div className="col-auto">
          <button className="btn btn-primary">Submit</button>
        </div>
      </div>
      {showForm && (
        <div className="modal fade show d-block" style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Admin Profile</h5>
                <button type="button" className="btn-close" onClick={() => setShowForm(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  {Object.entries(errors).map(([key, error]) => (
                    <div key={key} className="text-danger">{error}</div>
                  ))}
                  <div className="mb-3">
                    <label>Stadium Name *</label>
                    <input type="text" className="form-control" name="stadium_name" value={formData.stadium_name} onChange={handleChange} />
                  </div>
                  <div className="mb-3">
                    <label>Issuer Id (Company Id) *</label>
                    <input type="text" className="form-control" name="issuer_code" value={formData.issuer_code} onChange={handleChange} />
                  </div>
                  <div className="mb-3">
                    <label>Location Code (State Code) *</label>
                    <input type="text" className="form-control" name="location_code" value={formData.location_code} onChange={handleChange} />
                  </div>
                  <div className="mb-3">
                    <label>Discount Code *</label>
                    <input type="text" className="form-control" name="discount_code" value={formData.discount_code} onChange={handleChange} />
                  </div>
                  <div className="mb-3">
                    <label>Ticket Type *</label>
                    <input type="text" className="form-control" name="ticket_type" value={formData.ticket_type} onChange={handleChange} />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Close</button>
                  <button type="submit" className="btn btn-primary">Submit</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Header;
