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

const Manage_Accred_sectors = () => {
  return (
    <Container fluid className="p-4" style={{ minHeight: "100vh" }}>
      <Row className="mb-3">
        <Col xs={12} lg={8} className="mb-2 mb-lg-0">
          <h2>Registered Accreditation Cards</h2>
        </Col>
        <Col
          xs={12}
          lg={4}
          className="d-flex justify-content-lg-end align-items-center"
        >
          <Button variant="primary">
            Excel <i className="bi bi-download"></i>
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
          <Card className="mt-3 flex-grow-1">
            <Card.Header className="bg-white">
              <div className="d-flex">
                <strong>Registered Accreditation Sectors</strong>
                <Button
                  style={{
                    marginLeft: "10px",
                    height: "35px",
                    width: "350px",
                    backgroundColor: "#198754",
                    fontSize: "14px",
                  }}
                  variant="secondary"
                >
                  CONNECT GATE(ACCREDITATION SECTORES)
                </Button>
              </div>
            </Card.Header>
            <Card.Body className="d-flex flex-column">
              <div style={{ overflowX: "auto" }}>
                <Table striped hover responsive className="mb-0">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Accreditaion Type</th>
                      <th>Capacity</th>
                      <th>Status</th>
                      <th>Created at</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  {/* You can loop through records and create table rows here */}
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Manage_Accred_sectors;
