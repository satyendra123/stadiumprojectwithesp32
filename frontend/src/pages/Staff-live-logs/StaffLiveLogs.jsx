import React from "react";
import {
  Container,
  Row,
  Col,
  Table,
  Breadcrumb,
  Button,
  Card,
} from "react-bootstrap";

const StaffLiveLogs = () => {
  const records = [
    // {
    //   id: 1,
    //   image: "Image1",
    //   ticketNumber: "T001",
    //   pavilionGate: "Gate 1",
    //   pavilionSubGate: "Sub Gate A",
    //   device: "Device 1",
    //   dateTime: "2024-08-10 12:30:00",
    // },
    // {
    //   id: 2,
    //   image: "Image2",
    //   ticketNumber: "T002",
    //   pavilionGate: "Gate 2",
    //   pavilionSubGate: "Sub Gate B",
    //   device: "Device 2",
    //   dateTime: "2024-08-10 12:35:00",
    // },
    // {
    //   id: 3,
    //   image: "Image3",
    //   ticketNumber: "T003",
    //   pavilionGate: "Gate 3",
    //   pavilionSubGate: "Sub Gate C",
    //   device: "Device 3",
    //   dateTime: "2024-08-10 12:40:00",
    // },
    // {
    //   id: 4,
    //   image: "Image3",
    //   ticketNumber: "T003",
    //   pavilionGate: "Gate 3",
    //   pavilionSubGate: "Sub Gate C",
    //   device: "Device 3",
    //   dateTime: "2024-08-10 12:40:00",
    // },
    // // ... add more records as needed
  ];

  return (
    <Container
      fluid
      className="p-4 d-flex flex-column"
      style={{ minHeight: "100vh" }}
    >
      <Row className="mb-3">
        <Col>
          <h2>Staff Access Live Logs,</h2>
          <p>Staff Entry Live History Logs - Tracking</p>
        </Col>
        <Col className="text-end">
          <Button>
            Excel <i className="bi bi-download"></i>
          </Button>
        </Col>
      </Row>

      <Breadcrumb>
        <Breadcrumb.Item href="#">Dashboard</Breadcrumb.Item>
        <Breadcrumb.Item active>Live Logs</Breadcrumb.Item>
      </Breadcrumb>

      <Card className="mt-3 flex-grow-1">
        <Card.Header className="bg-white">
          <strong>TOP 100 RECORDS</strong>
        </Card.Header>
        <Card.Body className="d-flex flex-column">
          <Table striped hover responsive className="mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Staff id</th>
                <th>Name (usertype)</th>
                <th>phonenumber</th>
                <th>Access Card Number</th>
                <th>Device</th>
                <th>Main GAte/Sub Gate</th>
                <th>Entry DateTime</th>
              </tr>
            </thead>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default StaffLiveLogs;
