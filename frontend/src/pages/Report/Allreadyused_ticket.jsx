import React, { useEffect, useState } from "react";
import { Container, Row, Col, Form, Button, Table, Modal } from "react-bootstrap";
import axios from "axios";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
const Allreadyused_ticket = () => {
  const [ticketLogs, setTicketLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const fetchReports = async () => {
    const API_PATH = process.env.REACT_APP_API_PATH;
    try {
      setLoading(true);
      const token = localStorage.getItem("user-info"); // Replace with actual token
      const response = await axios.get(`${API_PATH}/validation/ticket-already-used-report`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });
      setTicketLogs(response.data.ticket_logs);
      setLoading(false);
      setShowModal(true);
    } catch (err) {
      setError("Failed to fetch data");
      setLoading(false);
    }
  };

  // Function to generate PDF
  const generatePDF = () => {
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
  
      // Add title
      doc.setFontSize(14);
      doc.text("All Ready Used Report", 14, 10);
      if (!ticketLogs || ticketLogs.length === 0) {
        doc.text("No data available", 14, 20);
        doc.save("allreadyused_report.pdf");
        return;
      }
      // Updated headers
      const headers = [
        "ticket_qr_code",
        "Gate Name",
        "Sector Code",
        "updated_at",
        "Message",
      ];
      // Updated data mapping
      const data = ticketLogs.map(log => [
        log.ticket_qr_code,
        log.name,
        log.sector_code,
        new Date(log.updated_at).toLocaleString(),
        log.message,
      ]);
  
      // Add table using autoTable
      doc.autoTable({
        head: [headers],
        body: data,
        startY: 20,
        theme: "striped",
        styles: { fontSize: 9, halign: "center" }, // Center align text
        headStyles: { fillColor: [102, 76, 190], halign: "center" }, // Center align headers
      });
  
      // Save PDF
      doc.save("Allreadyused_report.pdf");
    } catch (error) {
      console.error("PDF Generation Error:", error);
      setError("Failed to generate PDF");
    }
  };
  

  // Function to generate Excel
  const generateExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      ticketLogs.map((log) => ({
        ID: log.id,
        "Ticket QR Code": log.ticket_qr_code,
        "Gate Name": log.name,
        "Sector Code": log.sector_code,
        "Updated At": new Date(log.updated_at).toLocaleString(),
        Message: log.message,
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Reports");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(data, "allreadyused_report.xlsx");
  };
  

  return (
    <Container fluid style={{ marginTop: "22px" }}>
      <div className="match-card card p-4">
        <Form>
          <Form.Group controlId="" className="mb-3">
            <Form.Control as="select">
              <option value="">All ready used report</option>
              <option value="">All ready used report</option>
            </Form.Control>
          </Form.Group>
          <Row className="mt-1">
            <Col xs={12} className="d-flex justify-content-start">
              <Button
                style={{ backgroundColor: "#664CBE" }}
                variant="primary"
                type="button"
                onClick={fetchReports}
                disabled={loading}
              >
                {loading ? "Generating..." : "Generate Report"}
              </Button>
              <Button variant="secondary" type="button" className="ms-3">
                Cancel
              </Button>
            </Col>
          </Row>
        </Form>
      </div>

      {/* Report Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>All Ready Used Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error ? (
            <div className="text-danger mb-3">{error}</div>
          ) : (
            <>
              <div className="table-responsive">
                <Table striped bordered hover>
                  <thead className="table-primary">
                    <tr>
                      {["Ticket QR Code", "Gate Name","Sector Code","Updated At","Message"].map((header, index) => (
                        <th key={index}>{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ticketLogs.map((log) => (
                      <tr key={log.id}>
                        <td>{log.ticket_qr_code}</td>
                        <td>{log.name}</td>
                        <td>{log.sector_code}</td>
                        <td>{new Date(log.updated_at).toLocaleString()}</td>
                        <td>{log.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
              {!ticketLogs.length && <div className="text-muted">No records found</div>}
              <div className="d-flex justify-content-end mt-4 gap-2">
                <Button variant="success" onClick={generateExcel}>
                  Export to Excel
                </Button>
                <Button variant="danger" onClick={generatePDF}>
                  Export to PDF
                </Button>
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

    </Container>
  );
};

export default Allreadyused_ticket;
