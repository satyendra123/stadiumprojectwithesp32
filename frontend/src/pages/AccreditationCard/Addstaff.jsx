import React from "react";
import { Container, Row, Col, Form, Button } from "react-bootstrap";

const Addstaff = () => {
  return (
    <Container fluid className="mt-4">
      <h2 className="mb-4">Stadium Staff's,</h2>
      <p>Register new Staff here!!</p>
      <div style={{ height: "1070px" }} className="card">
        <Form style={{ width: "90%", marginLeft: "55px" }}>
          <Row style={{ marginTop: "10px" }}>
            <Col xs={12}>
              <h5>Enter the details of Staff.</h5>
              <Form.Group controlId="formStaffID" className="mb-4">
                <Form.Label>Staff ID</Form.Label>
                <Form.Control type="text" placeholder="Enter Staff ID" />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={12}>
              <Form.Group controlId="formFirstName" className="mb-4">
                <Form.Label>First Name</Form.Label>
                <Form.Control type="text" placeholder="Enter First Name" />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={12}>
              <Form.Group controlId="formLastName" className="mb-4">
                <Form.Label>Last Name</Form.Label>
                <Form.Control type="text" placeholder="Enter Last Name" />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={12}>
              <Form.Group controlId="formPhoneNumber" className="mb-4">
                <Form.Label>Phone Number</Form.Label>
                <Form.Control type="Number" placeholder="Enter Phone Number" />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={12}>
              <Form.Group controlId="formEmailID" className="mb-4">
                <Form.Label>Email ID</Form.Label>
                <Form.Control type="email" placeholder="Enter Email ID" />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={12}>
              <Form.Group controlId="formStaffType" className="mb-4">
                <Form.Label>Staff Type</Form.Label>
                <Form.Select>
                  <option value="" disabled selected>
                    Select Staff Type
                  </option>
                  <option value="groundskeepers">Groundskeepers</option>
                  <option value="security">Security Personal</option>
                  <option value="ticketing">Ticketing Staff</option>
                  <option value="ushers">Ushers</option>
                  <option value="announcers">Stadium Announcers</option>
                  <option value="scoreboard">Scoreboard Operators</option>
                  <option value="media">Media and Press Staff</option>
                  <option value="catering">
                    Catering and Concession Staff
                  </option>
                  <option value="medical">Medical Team</option>
                  <option value="event_managers">Event Managers</option>
                  <option value="cleaning">
                    Cleaning and Maintenance Crew
                  </option>
                  <option value="parking">Parking Attendants</option>
                  <option value="transportation">
                    Transportation Coordinators
                  </option>
                  <option value="hospitality">Hospitality Staff</option>
                  <option value="retail">Retail and Merchandise Staff</option>
                  <option value="technology">Technology and IT Support</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={12}>
              <Form.Group controlId="formAccessCardNumber" className="mb-4">
                <Form.Label>Access Card Number</Form.Label>
                <Form.Control
                  type="Number"
                  placeholder="Enter the Card Number"
                />
              </Form.Group>
            </Col>
          </Row>
          {/* Start Date Calendar Input */}
          <Row>
            <Col xs={12}>
              <Form.Group controlId="formStartDate" className="mb-4">
                <Form.Label>Start Date</Form.Label>
                <Form.Control type="date" />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={12}>
              <Form.Group controlId="formStartDate" className="mb-4">
                <Form.Label>End Date</Form.Label>
                <Form.Control type="date" />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col xs={12}>
              <Form.Group controlId="formStatus" className="mb-4">
                <Form.Label>Status</Form.Label>
                <Form.Select>
                  <option value="" disabled selected>
                    Select Status
                  </option>
                  <option value="active">Active</option>
                  <option value="deactive">Deactive</option>
                </Form.Select>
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
        </Form>
      </div>
    </Container>
  );
};

export default Addstaff;
