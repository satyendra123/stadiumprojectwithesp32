import React, { useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

const RegisterForm = () => {
  const [formData, setFormData] = useState({
    username: "",
    first_name: "",
    last_name: "",
    password1: "",
    password2: "",
  });

  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({}); // For form validation errors
  const API_PATH = process.env.REACT_APP_API_PATH;

  // Replace with your actual token
  const token = localStorage.getItem("user-info");
  console.log("Token from localStorage:", token); // Debugging the token

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData({ ...formData, [id]: value });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.username) newErrors.username = "Username is required";
    if (!formData.first_name) newErrors.first_name = "First name is required";
    if (!formData.last_name) newErrors.last_name = "Last name is required";
    if (!formData.password1) newErrors.password1 = "Password is required";
    if (formData.password1 !== formData.password2) newErrors.password2 = "Passwords must match";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0; // If no errors, form is valid
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate the form before submitting
    if (!validateForm()) {
      setMessage("Please correct the errors before submitting.");
      return;
    }

    try {
      console.log("Submitting form data:", formData); // Debugging the form data

      const response = await axios.post(
        `${API_PATH}/api/auth/register/`,
        formData,
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      console.log("Response status:", response.status); // Debugging the response status
      console.log("Response data:", response.data); // Debugging the response data

      if (response.status === 204) {
        setMessage("Registration successful!");
        console.log("Registration response:", response.data);
        // Clear form fields
        setFormData({
          username: "",
          first_name: "",
          last_name: "",
          password1: "",
          password2: "",
        });
      }
    } catch (error) {
      console.error("Error during form submission:", error); // Debugging the error

      if (error.response) {
        console.error("Error Response:", error.response.data); // Debugging error response
        const errorMessage =
          error.response.data.username
            ? `Error: ${error.response.data.username[0]}`
            : error.response.data.message || "Registration failed";
        setMessage(errorMessage);
      } else {
        setMessage("Error: Something went wrong!");
      }
    }
  };

  return (
    <div className="container mt-5">
      <div
        style={{ backgroundColor: "white", height: "94vh", borderRadius: "20px" }}
        className="row justify-content-center"
      >
        <div className="col-md-12">
          <h2 className="mb-4 mt-3">Register User</h2>
          {message && <div className="alert alert-info">{message}</div>}
          <form onSubmit={handleSubmit}>
            <div className="row mb-3">
              <div className="col-md-12">
                <label htmlFor="username" className="form-label">
                  Username
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="username"
                  placeholder="Enter your username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
                {errors.username && <div className="text-danger">{errors.username}</div>}
              </div>
              <div className="col-md-12">
                <label htmlFor="first_name" className="form-label">
                  First Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="first_name"
                  placeholder="Enter your first name"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                />
                {errors.first_name && <div className="text-danger">{errors.first_name}</div>}
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-12">
                <label htmlFor="last_name" className="form-label">
                  Last Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="last_name"
                  placeholder="Enter your last name"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                />
                {errors.last_name && <div className="text-danger">{errors.last_name}</div>}
              </div>
              <div className="col-md-12">
                <label htmlFor="password1" className="form-label">
                  Password
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="password1"
                  placeholder="Enter your password"
                  value={formData.password1}
                  onChange={handleChange}
                  required
                />
                {errors.password1 && <div className="text-danger">{errors.password1}</div>}
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-12">
                <label htmlFor="password2" className="form-label">
                  Confirm Password
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="password2"
                  placeholder="Confirm your password"
                  value={formData.password2}
                  onChange={handleChange}
                  required
                />
                {errors.password2 && <div className="text-danger">{errors.password2}</div>}
              </div>
            </div>

            <div className="row">
              <div className="col-12 text-center">
                <button type="submit" className="btn btn-primary w-100">
                  Register
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;
