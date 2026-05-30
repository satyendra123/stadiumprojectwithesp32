import React, { useState, useEffect } from "react";
import { Container,Row,Col,Table,Breadcrumb,Button,Card,Modal,Form,
} from "react-bootstrap";
import axios from "axios";
import "./Register_New_Matches.css";

const Managematches = () => {
  const [matches, setMatches] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [updatedMatch, setUpdatedMatch] = useState({});
  const API_PATH = process.env.REACT_APP_API_PATH;

  const token = localStorage.getItem("user-info");

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const response = await axios.get(`${API_PATH}/match/match`, {
        headers: { Authorization: `Token ${token}` },
      });
      setMatches(response.data);
    } catch (error) {
      console.error("Error fetching matches:", error);
    }
  };

  const handleEditClick = async (matchId) => {
    try {
      const response = await axios.get(
        `${API_PATH}/match/match/${matchId}`,
        { headers: { Authorization: `Token ${token}` } }
      );

      const matchData = response.data;

      const formatDateTime = (dateString) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
      };

      setSelectedMatch(matchData);
      setUpdatedMatch({
        ...matchData,
        match_start_time: formatDateTime(matchData.match_start_time),
        match_end_time: formatDateTime(matchData.match_end_time),
      });
      setShowModal(true);
    } catch (error) {
      console.error("Error fetching match details:", error);
    }
  };

  const handleInputChange = (e, fieldName) => {
    if (fieldName === "team_1_icon" || fieldName === "team_2_icon") {
      setUpdatedMatch({
        ...updatedMatch,
        [fieldName]: e.target.files[0],
      });
    } else {
      setUpdatedMatch({
        ...updatedMatch,
        [e.target.name]: e.target.value,
      });
    }
  };

 
  const handleUpdateMatch = async () => {
    try {
      const formData = new FormData();
      
      // Append all fields except 'created_by'
      Object.entries(updatedMatch).forEach(([key, value]) => {
        if (key === "created_by") return; // Exclude created_by field
  
        if (key === "team_1_icon" || key === "team_2_icon") {
          if (value instanceof File) {
            formData.append(key, value);
          }
        } else if (key === "match_start_time" || key === "match_end_time") {
          formData.append(key, new Date(value).toISOString());
        } else {
          formData.append(key, value);
        }
      });
  
      await axios.put(
        `${API_PATH}/match/match/${selectedMatch.id}`,
        formData,
        {
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      
      alert("Match updated successfully");
      setShowModal(false);
      fetchMatches();
    } catch (error) {
      console.error("Error updating match:", error);
    }
  };

  const handleDeleteMatch = async (matchId) => {
    if (!window.confirm("Are you sure you want to delete this match?")) {
      return;
    }
  
    try {
      await axios.delete(`${API_PATH}/match/match/${matchId}`, {
        headers: { Authorization: `Token ${token}` },
      });
  
      alert("Match deleted successfully");
      fetchMatches();
    } catch (error) {
      console.error("Error deleting match:", error);
    }
  };
  
  return (
    <Container fluid className="p-4" style={{ minHeight: "100vh" }}>
    <Row className="mb-3">
      <Col xs={12} lg={8}>
        <h3>Registered Stadium Match</h3>
        <p>All registered Stadium Matches</p>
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

    <Row>
      <Col xs={12}>
        <Card style={{height:"500px"}} className="mt-3">
          <Card.Header className="bg-white">
            <strong>Registered Stadium Match</strong>
          </Card.Header>
          <Card.Body>
            <Table striped hover responsive className="mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Match (Match ID)</th>
                  <th>Team1 vs Team2</th>
                  <th>Start DateTime</th>
                  <th>End DateTime</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {matches.length > 0 ? (
                  matches.map((match, index) => (
                    <tr key={match.id}>
                      <td>{index + 1}</td>
                      <td>{match.match_id}</td>
                 <td>
                 {match.team_1_name}
                      <img
                     src={
                           match.team_1_icon_base64
                             ? match.team_1_icon_base64.startsWith("http")
                               ? match.team_1_icon
                               : `data:image/png;base64,${match.team_1_icon_base64}`
                             : "placeholder.png" // Provide a default image if null
                         }
                         alt="Team 1"
                         width="70"
                         height="70"
                       />

{/* In the table rows for team_2_icon */}
       <img
         src={
           match.team_2_icon_base64
             ? match.team_2_icon_base64.startsWith("http")
               ? match.team_2_icon
               : `data:image/png;base64,${match.team_2_icon_base64}`
             : "placeholder.png" // Provide a default image if null
         }
         alt="Team 2"
         width="70"
         height="70"
       />
                      {match.team_2_name}

                      </td>
                      <td>{new Date(match.match_start_time).toLocaleString()}</td>
                      <td>{new Date(match.match_end_time).toLocaleString()}</td>
                      <td>{match.status ? "Active" : "Inactive"}</td>
                      <td>
                        <div className="d-flex">
                          <Button variant="warning" size="sm" className="me-1" onClick={() => handleEditClick(match.id)}>
                            <i className="bi bi-pencil-square"></i>
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => handleDeleteMatch(match.id)}>
                           <i className="bi bi-trash"></i>
                          </Button>

                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center">
                      No matches found
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </Col>
    </Row>

      {/* Edit Match Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Match</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedMatch && (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Match ID</Form.Label>
                <Form.Control
                  type="text"
                  name="match_id"
                  value={updatedMatch.match_id || ""}
                  onChange={handleInputChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Team 1 Name</Form.Label>
                <Form.Control
                  type="text"
                  name="team_1_name"
                  value={updatedMatch.team_1_name || ""}
                  onChange={handleInputChange}
                />
              </Form.Group>

            {/* Team 1 Icon Preview */}
<Form.Group className="mb-3">
  <Form.Label>Team 1 Icon</Form.Label>
  <Form.Control
    type="file"
    accept="image/*"
    onChange={(e) => handleInputChange(e, "team_1_icon")}
  />
  {(updatedMatch.team_1_icon_base64 || updatedMatch.team_1_icon instanceof File) && (
    <img
      src={
        updatedMatch.team_1_icon instanceof File
          ? URL.createObjectURL(updatedMatch.team_1_icon)
          : updatedMatch.team_1_icon_base64.startsWith("http")
          ? updatedMatch.team_1_icon
          : `data:image/png;base64,${updatedMatch.team_1_icon_base64}`
      }
      alt="Team 1"
      width="30"
      height="30"
      className="mt-2"
    />
  )}
</Form.Group>

{/* Team 2 Icon Preview */}
           <Form.Group className="mb-3">           
             <Form.Label>Team 2 Icon</Form.Label>
             <Form.Control
               type="file"
               accept="image/*"
               onChange={(e) => handleInputChange(e, "team_2_icon")}
             />
             {(updatedMatch.team_2_icon_base64 || updatedMatch.team_2_icon instanceof File) && (
               <img
                 src={
                updatedMatch.team_2_icon instanceof File
               ? URL.createObjectURL(updatedMatch.team_2_icon)
               : updatedMatch.team_2_icon_base64.startsWith("http")
               ? updatedMatch.team_2_icon
               : `data:image/png;base64,${updatedMatch.team_2_icon_base64}`
               }
               alt="Team 2"
               width="30"
               height="30"
               className="mt-2"
                      />
                 )}
                </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Start DateTime</Form.Label>
                <Form.Control
                  type="datetime-local"
                  name="match_start_time"
                  value={updatedMatch.match_start_time || ""}
                  onChange={handleInputChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>End DateTime</Form.Label>
                <Form.Control
                  type="datetime-local"
                  name="match_end_time"
                  value={updatedMatch.match_end_time || ""}
                  onChange={handleInputChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Status</Form.Label>
                <Form.Select
                  name="status"
                  value={updatedMatch.status}
                  onChange={handleInputChange}
                >
                  <option value={true}>Active</option>
                  <option value={false}>Inactive</option>
                </Form.Select>
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={handleUpdateMatch}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Managematches;