import React, { useEffect, useState } from "react";
import { Container, Row, Col, Form, Button, Table, Modal } from "react-bootstrap";
import axios from "axios";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import Undknown_report from "./Undknown_report"
import Validgatereports from  "./Validgatereports"
import Allreadyused_ticket from "./Allreadyused_ticket";
import Local_accrediatrion_report from "./Local_accrediatrion_report";
import Central_accred_report from "./Central_accred_report";
import Local_unique_accred_report from "./Local_unique_accred_report";
import Central_Unique_accred_report from "./Central_Unique_accred_report";

const Reports = () => {
  const [ticketLogs, setTicketLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const API_PATH = process.env.REACT_APP_API_PATH;
  const fetchReports = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("user-info"); // Replace with actual token
      const response = await axios.get(`${API_PATH}/validation/wrong-gate-report`, {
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
      doc.text("Entry Tickets History Report", 14, 10);
  
      if (!ticketLogs || ticketLogs.length === 0) {
        doc.text("No data available", 14, 20);
        doc.save("wrong_gate_report.pdf");
        return;
      }
  
      // Prepare data
      const headers = [
        "Ticket QR Code",
        "Gate Name", 
        "Sector Code",
        "Updated At",
        "Message"
      ];
  
      const data = ticketLogs.map(log => [
        log.ticket_qr_code,
        log.name,
        log.sector_code,
        new Date(log.updated_at).toLocaleString(),
        log.message
      ]);
  
      // Add table using autoTabl
      doc.autoTable({
        head: [headers],
        body: data,
        startY: 20,
        theme: "striped",
        styles: { fontSize: 9, halign: "center" }, // Center align text
        headStyles: { fillColor: [102, 76, 190], halign: "center" }, // Center align headers
      });
      
  
      // Save PDF
      doc.save("wrong_gate_report.pdf");
    } catch (error) {
      console.error("PDF Generation Error:", error);
      setError("Failed to generate PDF");
    }
  };

  // Function to generate Excel
  const generateExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      ticketLogs.map((log) => ({
        "Ticket QR Code": log.ticket_qr_code,
        "Gate Name": log.name,
        "Access Type": log.sector_code,
        "Updated At": new Date(log.updated_at).toLocaleString(),
        "Message":log.message
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Reports");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(data, "wrong_gate_report.xlsx");
  };

  return (
    <Container fluid style={{ marginTop: "22px" }}>
      <h2>Entry Tickets History Reports</h2>
      <p>Report generating accordingly.</p>
      <div className="match-card card p-4">
        <Form>
          <h5>TICKETS (ENTRY) HISTORY REPORTS</h5>
          <Form.Group controlId="" className="mb-3">
            <Form.Label>
              Reports <span style={{ color: "red" }}>*</span>
            </Form.Label>
            <Form.Control as="select">
              <option value="">Wrong gate report</option>
              <option value="">Wrong gate report</option>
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
    <Modal.Title>Wrong Gate Report Details</Modal.Title>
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
                {["Ticket QR Code", "Gate Name", "Sector Code", "Updated At", "Message"].map((header, index) => (
                  <th key={index}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ticketLogs?.map((log) => (
                <tr key={log.id}>
                  <td>{log.ticket_qr_code || "N/A"}</td>
                  <td>{log.name || "N/A"}</td>
                  <td>{log.sector_code || "N/A"}</td>
                  <td>{log.updated_at ? new Date(log.updated_at).toLocaleString() : "N/A"}</td>
                  <td>{log.message || "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
        {!ticketLogs.length && <div className="text-muted">No records found</div>}
      </>
    )}
    <div className="d-flex justify-content-end mt-3">
      <Button variant="success" onClick={generateExcel} className="me-2">
        Download Excel
      </Button>
      <Button variant="danger" onClick={generatePDF}>
        Download PDF
      </Button>
    </div>
  </Modal.Body>
  <Modal.Footer>
    <Button variant="secondary" onClick={() => setShowModal(false)}>
      Close
    </Button>
  </Modal.Footer>
</Modal>

      <Undknown_report/>
      <Validgatereports/>
      <Allreadyused_ticket/>
      <Local_accrediatrion_report/>
      <Central_accred_report/>
      <Local_unique_accred_report/>
      <Central_Unique_accred_report/>
    </Container>
  );
};
export default Reports;
