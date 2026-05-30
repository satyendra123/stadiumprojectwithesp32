import React, { useState } from "react";
import { Container, Row, Col, Form, Button, Table, Modal } from "react-bootstrap";
import axios from "axios";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
const Local_unique_accred_report = () => {
  const [ticket_logs, setTicketLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const API_PATH = process.env.REACT_APP_API_PATH;
  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("user-info");
      const response = await axios.get(
        `${API_PATH}/validation/central-unique-accreditation-report`,
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );
      setTicketLogs(response.data?.ticket_logs || []);
      setLoading(false);
      setShowModal(true);
    } catch (err) {
      setError(err.message || "Failed to fetch data");
      setLoading(false);
      setShowModal(true);
    }
  };

  const generatePDF = () => {
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      doc.setFontSize(14);
      doc.text("Central Unique Accreditation Report", 14, 10);

      if (!ticket_logs.length) {
        doc.text("No data available", 14, 20);
        doc.save("Central_unique_accreditation_report.pdf");
        return;
      }

      const headers = [
      
        "Accred Code",
        "Count",
        "Updated At",
        "Sector Code",
        "Message",
      ];
      const data = ticket_logs.map(log => [
        log.accred_code || "N/A",
        log.count || "N/A",
        log.updated_at ? new Date(log.updated_at).toLocaleString() : "N/A",
        log.sector_code || "N/A",
        log.message || "N/A",
      ]);

      doc.autoTable({
        head: [headers],
        body: data,
        startY: 20,
        theme: "striped",
        styles: { fontSize: 9, halign: "center" },
        headStyles: { fillColor: [102, 76, 190], halign: "center" },
      });

      doc.save("Central_unique_accreditation_report.pdf");
    } catch (error) {
      console.error("PDF Generation Error:", error);
      setError("Failed to generate PDF");
    }
  };

  const generateExcel = () => {
    try {
      if (!ticket_logs.length) {
        setError("No data to export");
        return;
      }

      const worksheet = XLSX.utils.json_to_sheet(
        ticket_logs.map(log => ({
          
          "Accred Code": log.accred_code || "N/A",
          "Count": log.count || "N/A",
          "Updated At": log.updated_at ? new Date(log.updated_at).toLocaleString() : "N/A",
          "Sector Code": log.sector_code || "N/A",
          "Message": log.message || "N/A",
        }))
      );

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Reports");
      const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
      const data = new Blob([excelBuffer], { 
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" 
      });
      saveAs(data, "Central_unique_accreditation_report.xlsx");
    } catch (error) {
      console.error("Excel Generation Error:", error);
      setError("Failed to generate Excel");
    }
  };

  return (
    <Container fluid style={{ marginTop: "22px" }}>
      <div className="match-card card p-4">
        <Form>
          <Form.Group controlId="reportType" className="mb-3">
            <Form.Control as="select" defaultValue="Central_unique_accreditation_report">
              <option value="Central_unique_accreditation_report">Central Unique Accreditation Report</option>
              <option value="Central_unique_accreditation_report">Central Unique Accreditation Report</option>
            </Form.Control>
          </Form.Group>
          <Row className="mt-1">
            <Col xs={12} className="d-flex justify-content-start">
              <Button
                style={{ backgroundColor: "#664CBE" }}
                variant="primary"
                onClick={fetchReports}
                disabled={loading}
              >
                {loading ? "Generating..." : "Generate Report"}
              </Button>
              <Button variant="secondary" className="ms-3" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
            </Col>
          </Row>
        </Form>
      </div>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>Central Unique Accreditation Report</Modal.Title>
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
                      {[
                        "Accred Code",
                        "Count",
                        "Updated At",
                        "Sector Code",
                      ].map((header, index) => (
                        <th key={index}>{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ticket_logs?.map((log) => (
                      <tr key={log.id}>
                        
                        <td>{log.accred_code|| "N/A"}</td>
                        <td>{log.count ? new Date(log.updated_at).toLocaleString() : "N/A"}</td>
                        <td>{log.updated_at || "N/A"}</td>
                        <td>{log.sector_code || "N/A"}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
              {!ticket_logs.length && <div className="text-muted">No records found</div>}
            </>
          )}
          <div className="d-flex justify-content-end mt-4 gap-2">
            <Button variant="success" onClick={generateExcel}>
              Export to Excel
            </Button>
            <Button variant="danger" onClick={generatePDF}>
              Export to PDF
            </Button>
          </div>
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

export default Local_unique_accred_report;