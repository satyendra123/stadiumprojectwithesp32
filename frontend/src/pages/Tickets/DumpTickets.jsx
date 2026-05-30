import { useState, useEffect, useRef } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import "./DumpTickets.css";

const DumpTickets = () => {
  const [matches, setMatches] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState("");
  const [visitorFile, setVisitorFile] = useState(null);
  const [isTestTicket, setIsTestTicket] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const API_PATH = process.env.REACT_APP_API_PATH;
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchMatches = async () => {
      const token = localStorage.getItem("user-info");
      try {
        const response = await axios.get(`${API_PATH}/match/match`, {
          headers: { Authorization: `Token ${token}` }
        });
        setMatches(response.data);
      } catch (error) {
        console.error("Error fetching matches:", error);
        Swal.fire("Error", "Failed to load matches", "error");
      }
    };
    fetchMatches();
  }, [API_PATH]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem("user-info");

    // Validation checks
    if (!selectedMatch) {
      Swal.fire("Error", "Please select a match", "error");
      setIsSubmitting(false);
      return;
    }

    if (!visitorFile) {
      Swal.fire("Error", "Please select a CSV file", "error");
      setIsSubmitting(false);
      return;
    }

    // File type validation
    if (!visitorFile.name.endsWith(".csv")) {
      Swal.fire("Error", "Only CSV files are allowed", "error");
      setIsSubmitting(false);
      return;
    }

    const formData = new FormData();
    formData.append("file", visitorFile);
    formData.append("match_id", selectedMatch);
    formData.append("is_test_ticket", isTestTicket ? "True" : "False");

    try {
      const response = await axios.post(
        `${API_PATH}/match/upload/ticket/data`,
        formData,
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      Swal.fire("Success", "Tickets uploaded successfully!", "success");
      
      // Reset form
      setSelectedMatch("");
      setVisitorFile(null);
      setIsTestTicket(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      let errorMessage = "Failed to upload tickets";
      if (error.response) {
        errorMessage = error.response.data?.detail || 
                      error.response.data?.message || 
                      JSON.stringify(error.response.data);
      } else if (error.request) {
        errorMessage = "No response from server";
      } else {
        errorMessage = error.message;
      }
      
      Swal.fire({
        icon: 'error',
        title: 'Upload Failed',
        html: `<small>${errorMessage}</small>`,
        scrollbarPadding: false
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container fluid style={{ marginTop: "22px" }}>
      <h2>Stadium - Generate Tickets</h2>
      <p>Register new tickets here!</p>
      <div className="match-card card">
        <Form onSubmit={handleSubmit}>
          <div className="mb-4 p-3">
            <Row>
              <Col xs={12}>
                <h5>VISITOR TICKETS</h5>
              </Col>
            </Row>
            <Row className="mb-5">
              <Col xs={12} md={6}>
                <Form.Group controlId="visitorMatch">
                  <Form.Label>
                    Select Match <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    value={selectedMatch}
                    onChange={(e) => setSelectedMatch(e.target.value)}
                    disabled={isSubmitting}
                  >
                    <option value="">Select Match</option>
                    {matches.map((match) => (
                      <option key={match.match_id} value={match.match_id}>
                        {match.team_1_name} vs {match.team_2_name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col xs={12} md={6}>
                <Form.Group controlId="visitorFile">
                  <Form.Label>
                    Choose visitor tickets (.csv) <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="file"
                    accept=".csv"
                    onChange={(e) => setVisitorFile(e.target.files[0])}
                    ref={fileInputRef}
                    disabled={isSubmitting}
                    key={visitorFile?.name}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={12}>
                <Form.Group controlId="isTestTicket">
                  <Form.Check
                    type="checkbox"
                    label="Is Test Ticket"
                    checked={isTestTicket}
                    onChange={(e) => setIsTestTicket(e.target.checked)}
                    disabled={isSubmitting}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col xs={12} className="d-flex justify-content-start">
                <Button 
                  variant="primary" 
                  className="me-3" 
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Uploading...' : 'Import'}
                </Button>
                <Button 
                  variant="secondary" 
                  type="button"
                  onClick={() => {
                    setSelectedMatch("");
                    setVisitorFile(null);
                    setIsTestTicket(false);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              </Col>
            </Row>
          </div>
        </Form>
      </div>
    </Container>
  );
};

export default DumpTickets;