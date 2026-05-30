import React, { useState } from "react";
import { Container, Row, Col, Form, Button, InputGroup } from "react-bootstrap";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns";
import { FaCalendarAlt } from "react-icons/fa";
import Axios from "axios";
import "./Register_New_Matches.css";

const Register_New_Matches = () => {
  const [formData, setFormData] = useState({
    matchType: "",
    matchCode: "",
    team1Name: "",
    team1Icon: "",
    team2Name: "",
    team2Icon: "",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    entryStartTime: "",
  });

  const [responseMessage, setResponseMessage] = useState("");
  const API_PATH = process.env.REACT_APP_API_PATH;

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle file inputs
  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (files.length > 0) {
      console.log(`Selected file for ${name}:`, files[0]); // Debugging log
      setFormData({ ...formData, [name]: files[0] });
    }
  };
  

  // Format date to yyyy-MM-dd
  const formatDate = (date) => {
    return date ? format(date, "yyyy-MM-dd") : "";
  };

  // Handle form submission
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const data = new FormData();
    data.append("team_1_icon", formData.team1Icon);
    data.append("team_2_icon", formData.team2Icon);
    data.append("team_1_name", formData.team1Name);
    data.append("team_2_name", formData.team2Name);
    
    console.log("FormData before sending:");
    for (let [key, value] of data.entries()) {
      console.log(`${key}:`, value);
    }
  
  
    const matchStartTime =
      formData.startDate && formData.startTime
        ? `${formatDate(formData.startDate)}T${formData.startTime}:00`
        : null;
    const matchEndTime =
      formData.endDate && formData.endTime
        ? `${formatDate(formData.endDate)}T${formData.endTime}:00`
        : matchStartTime; // Use matchStartTime as default if end time is not provided
  
    const entryStartTime =
      formData.startDate && formData.entryStartTime
        ? `${formatDate(formData.startDate)}T${formData.entryStartTime}:00`
        : null;
  
    if (matchStartTime) data.append("match_start_time", matchStartTime);
    if (matchEndTime) data.append("match_end_time", matchEndTime);
    if (entryStartTime) data.append("entry_start_time", entryStartTime);
  
    data.append("match_id", formData.matchCode);
    data.append("match_type", formData.matchType);
   
    // Get the token from localStorage or sessionStorage
    const token = localStorage.getItem("user-info"); // Adjust this based on where you store the token
    console.log(token);
  
    try {
      const response = await Axios.post(`${API_PATH}/match/match`, data, {
        headers: {
          Authorization: `Token ${token}`, // Attach token in headers
          // "Content-Type": "multipart/form-data", // Required for FormData
        },
      });
      
  
      if (response.data.alreadyRegistered) {
        alert("The match is already registered.");
      } else {
        alert("Match registered successfully!");
      }
  
      setResponseMessage(
        response.data.message || "Match registered successfully!"
      );
    } catch (error) {
      console.error(
        "Error registering match:",
        error.response ? error.response.data : error.message
      );
      setResponseMessage(
        `Error registering match: ${
          error.response ? error.response.data : error.message
        }`
      );
    }
  };
  

  return (
    <Container fluid style={{ marginTop: "22px" }}>
      <h2>Stadium Match Sections</h2>
      <p>Register new match here!</p>
      <div className="match-card card" style={{ height: "auto" }}>
        <Form className="p-4" onSubmit={handleSubmit}>
          {/* Match Details */}
          <Row className="mb-4">
            <Col xs={12}>
              <h5>Enter the Details of Match</h5>
            </Col>
          </Row>

          {/* Match Type and Match Code */}
          <Row className="mb-4">
            <Col xs={12} md={6}>
              <Form.Group controlId="matchType">
                <Form.Label>
                  Match Type (eg: Test, One-Day International, Twenty20)
                </Form.Label>
                <Form.Control
                  type="text"
                  name="matchType"
                  placeholder="Enter Match Type"
                  value={formData.matchType}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col xs={12} md={6} lg={6}>
              <Form.Group controlId="matchCode">
                <Form.Label>Match ID</Form.Label>
                <Form.Control
                  type="text"
                  name="matchCode"
                  placeholder="Enter Match Id"
                  value={formData.matchCode}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
          </Row>
          <hr />

          {/* Team 1 */}
          <Row className="mb-4">
            <Col xs={12} md={6}>
              <Form.Group controlId="team1Name">
                <Form.Label>Team 1</Form.Label>
                <Form.Control
                  type="text"
                  name="team1Name"
                  placeholder="Enter Team 1 Name"
                  value={formData.team1Name}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col xs={12} md={6}>
              <Form.Group controlId="team1Icon">
                <Form.Label>Team ICON (.png, .jpg)</Form.Label>
                <Form.Control
                  type="file"
                  name="team1Icon"
                  onChange={handleFileChange}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* VS Text */}
          <Row className="mb-4 text-center">
            <Col xs={12}>
              <h3 className="text-primary">VS</h3>
            </Col>
          </Row>

          {/* Team 2 */}
          <Row className="mb-4">
            <Col xs={12} md={6}>
              <Form.Group controlId="team2Name">
                <Form.Label>Team 2</Form.Label>
                <Form.Control
                  type="text"
                  name="team2Name"
                  placeholder="Enter Team 2 Name"
                  value={formData.team2Name}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col xs={12} md={6}>
              <Form.Group controlId="team2Icon">
                <Form.Label>Team ICON (.png, .jpg)</Form.Label>
                <Form.Control
                  type="file"
                  name="team2Icon"
                  onChange={handleFileChange}
                />
              </Form.Group>
            </Col>
          </Row>
          <hr />

          <Row className="mb-3">
            {/* Match Start Date */}
            <Col xs={12} sm={6} md={3}>
              <Form.Group controlId="startDate">
                <Form.Label>Match (Start Date)</Form.Label>
                <InputGroup>
                  <InputGroup.Text>
                    <FaCalendarAlt />
                  </InputGroup.Text>
                  <DatePicker
                    selected={formData.startDate}
                    onChange={(date) =>
                      setFormData({ ...formData, startDate: date })
                    }
                    dateFormat="yyyy-MM-dd"
                    placeholderText="yy-mm-dd"
                    className="form-control"
                  />
                </InputGroup>
              </Form.Group>
            </Col>

            {/* Match Start Time */}
            <Col xs={12} sm={6} md={2}>
              <Form.Group style={{ width: "150px" }} controlId="startTime">
                <Form.Label>Match (Start Time)</Form.Label>
                <Form.Control
                  type="time"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>

            {/* Match End Date */}
            <Col xs={12} sm={6} md={3}>
              <Form.Group controlId="endDate">
                <Form.Label>Match (End Date)</Form.Label>
                <InputGroup>
                  <InputGroup.Text>
                    <FaCalendarAlt />
                  </InputGroup.Text>
                  <DatePicker
                    selected={formData.endDate}
                    onChange={(date) =>
                      setFormData({ ...formData, endDate: date })
                    }
                    dateFormat="yyyy-MM-dd"
                    placeholderText="yy-mm-dd"
                    className="form-control"
                  />
                </InputGroup>
              </Form.Group>
            </Col>

            {/* Match End Time */}
            <Col xs={12} sm={6} md={2}>
              <Form.Group style={{ width: "150px" }} controlId="endTime">
                <Form.Label>Match (End Time)</Form.Label>
                <Form.Control
                  type="time"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>

            {/* Visitors Entry Allows Before */}
            <Col xs={12} sm={6} md={2}>
              <Form.Group style={{ width: "200px" }} controlId="entryStartTime">
                <Form.Label>Visitors Entry Allows Before</Form.Label>
                <Form.Control
                  type="time"
                  name="entryStartTime"
                  value={formData.entryStartTime}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mt-1">
            <Col xs={12} className="d-flex justify-content-start">
              <Button variant="primary" type="submit" className="me-4">
                Submit
              </Button>
              <Button variant="secondary" type="button">
                Cancel
              </Button>
            </Col>
          </Row>

          {responseMessage && (
            <Row className="mt-4">
              <Col xs={12}>
                <div className="alert alert-info">{responseMessage}</div>
              </Col>
            </Row>
          )}
        </Form>
      </div>
    </Container>
  );
};

export default Register_New_Matches;