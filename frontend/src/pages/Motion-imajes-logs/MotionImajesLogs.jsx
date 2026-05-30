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

const MotionImajesLogs = () => {
  const records = [
    // Sample records
  ];

  return (
    <Container
      fluid
      className="p-4 d-flex flex-column"
      style={{ minHeight: "100vh" }}
    >
      <Row className="mb-3">
        <Col>
          <h2>Motion Images Live Logs</h2>
          <p>
            Detecting moving objects within a video sequence Live History Logs
          </p>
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
                <th style={{ width: "10%" }}>#</th>
                <th style={{ width: "18%" }}>Block</th>
                <th style={{ width: "18%" }}>Gate</th>
                <th style={{ width: "18%" }}>Device</th>
                <th style={{ width: "18%" }}>Pavilion Sub Gate</th>
                <th style={{ width: "18%" }}>DateTime</th>
              </tr>
            </thead>
            {/* Add table body here */}
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default MotionImajesLogs;
