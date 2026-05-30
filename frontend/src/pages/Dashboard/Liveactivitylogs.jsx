import React, { useEffect, useState } from "react";
import { Container, Row, Col, Table } from "react-bootstrap";
import axios from "axios";
import "./Liveactivity.css";
import list_gate_data from "./DashboardImg/list_gate_data.png";

const LiveactivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const token = localStorage.getItem("user-info");
  const API_PATH = process.env.REACT_APP_API_PATH;
  const cardStyle = {
    height: '500px',
  };
  const data = [
    { time: "09:59 AM", gate: "Pavilion 1 Gate 4", ticket: "06XXX03" },
    { time: "12:54 PM", gate: "Pavilion 2 Gate 3", ticket: "06XXX03" },
    { time: "12:54 PM", gate: "Pavilion 4 Gate 6", ticket: "06XXX03" },
    { time: "12:54 PM", gate: "Pavilion 7 Gate 9", ticket: "06XXX03" },
    { time: "12:54 PM", gate: "Pavilion 10 Gate 11", ticket: "06XXX03" },
  ];
  useEffect(() => {
    const fetchLogs = async () => {
      try {
        console.log("Fetching logs from:", `${API_PATH}/validation/live-logs`);
        const response = await axios.get(`${API_PATH}/validation/live-logs`, {
          headers: { Authorization: `Token ${token}` },
        });
  
        console.log("API Response:", response.data); // Debugging API response
  
        // Extract 'ticket_logs' instead of assuming response is an array
        if (response.data.ticket_logs && Array.isArray(response.data.ticket_logs)) {
          setLogs(response.data.ticket_logs);
        } else {
          console.error("Unexpected API response format:", response.data);
          setLogs([]);
        }
      } catch (error) {
        console.error("Error fetching logs:", error); 
      }
    };
  
    fetchLogs();
  }, [token]);
  // Removed API_PATH from dependency array

  // Debugging logs
  useEffect(() => {
    console.log("Logs updated:", logs);
  }, [logs]);

  return (
    <Container fluid className="mt-5 liveactivityundermobilescreen">
      <Row className="mt-1">
        {/* Left Section */}
        <Col xs={12} lg={12} className="mb-3 bg-white" style={{ borderRadius: "12px" }}>
          {/* Heading Section */}
          <Col xs={12}>
            <h5 className="logs-heading-class">Live Activity Logs</h5>
          </Col>
          {/* Sort By Section */}
          <Col xs={12} className="mb-4">
            <span className="fw-normal">Sort By &#9662;</span>
          </Col>

          {/* Debugging: Display logs JSON */}
          {/* <pre style={{ background: "#f8f9fa", padding: "10px", borderRadius: "5px" }}>
            {JSON.stringify(logs, null, 2)}
          </pre> */}

          <Table striped bordered hover responsive className="rounded-table">
            <thead>
              <tr className="text-center">
                <th>Ticket Qr Code</th>
                <th>Device Ip</th>
                <th>Access Type</th>
                <th>Device Scan</th>
                <th>Sub Device Scan</th>
                <th>Updated At</th>
              </tr>
            </thead>
            <tbody>
              {logs.length > 0 ? (
                logs.map((log, index) => (
                  <tr key={log.id || index}>
                    <td className="text-center">{log.ticket_qr_code || "N/A"}</td>
                    <td className="text-center">{log.device_ip || "N/A"}</td>
                    <td className="text-center">{log.access_type === 0 ? "Denied" : "Granted"}</td>
                    <td className="text-center">{log.device_scan ? "Yes" : "No"}</td>
                    <td className="text-center">{log.sub_device_scan ? "Yes" : "No"}</td>
                    <td className="text-center">{log.updated_at ? new Date(log.updated_at).toLocaleString() : "N/A"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center">
                    ⚠️ No logs available
                  </td>
                </tr>
              )}
              {/* <tr>
                <td colSpan={6} className="text-end">
                  <a href="#history" className="fw-bold text-primary text-decoration-none">
                    SEE ALL HISTORY{" "}
                    <span style={{ fontSize: "1rem", fontWeight: "bold" }}>
                      <img src={list_gate_data} alt="list icon" />
                    </span>
                  </a>
                </td>
              </tr> */}
            </tbody>
          </Table>
        </Col>
         {/* Right Section */}

      </Row>
    </Container>
  );
};

export default LiveactivityLogs;
