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

const TicketsLiveLogs = () => {
  const records = [];
  return (
    <Container
      fluid
      className="p-4 d-flex flex-column"
      style={{ minHeight: "100vh" }}
    >
      <Row className="mb-3">
        <Col>
          <h1>Tickets Live Logs</h1>
          <p>Entry Tickets Live History Logs - Tracking</p>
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
                <th>Image</th>
                <th>Ticket Number</th>
                <th>Pavilion Gate</th>
                <th>Pavilion Sub Gate</th>
                <th>Entry Scanned Device/Sub Device</th>
                <th>Entry DateTime</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record, index) => (
                <tr key={record.id}>
                  <td>{index + 1}</td>
                  <td>{record.image}</td>
                  <td>{record.ticketNumber}</td>
                  <td>{record.pavilionGate}</td>
                  <td>{record.pavilionSubGate}</td>
                  <td>{record.device}</td>
                  <td>{record.dateTime}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
};
export default TicketsLiveLogs;
