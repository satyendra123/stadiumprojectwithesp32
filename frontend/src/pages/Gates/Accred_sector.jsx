import React, { useState, useEffect } from "react";
import { Container, Row, Col, Form, Button, Alert } from "react-bootstrap";
import axios from "axios";

function Accred_sector() {
  const [gates, setGates] = useState([]);
  const [subGates, setSubGates] = useState({});
  const [selectedGates, setSelectedGates] = useState([]);
  const [selectedSubGates, setSelectedSubGates] = useState({});
  const [isOpen, setIsOpen] = useState(false);
  const [isSubOpen, setIsSubOpen] = useState(false);
  const [loadingStates, setLoadingStates] = useState({
    gates: false,
    subgates: false
  });
  const [error, setError] = useState(null);
  const [selectedAllGates, setSelectedAllGates] = useState([]);

  const API_BASE = "http://192.168.8.100:8080/validation";
  const gateApiUrl = `${API_BASE}/gate`;
  const subGateApiUrl = `${API_BASE}/subgate`;
  const accredSectorUrl = `${API_BASE}/accred-sector/`;

  useEffect(() => {
    const fetchGates = async () => {
      try {
        setLoadingStates(prev => ({ ...prev, gates: true }));
        const token = localStorage.getItem("user-info");
        const response = await axios.get(gateApiUrl, {
          headers: { Authorization: `Token ${token}` },
        });
        setGates(response.data.results || response.data); // Handle paginated responses
      } catch (error) {
        console.error("Gate fetch error:", error);
        setError("Failed to load gates. Please try again later.");
      } finally {
        setLoadingStates(prev => ({ ...prev, gates: false }));
      }
    };
    fetchGates();
  }, []);

  const fetchSubGates = async (gateId) => {
    try {
      setLoadingStates(prev => ({ ...prev, subgates: true }));
      setError(null);

      const token = localStorage.getItem("user-info");
      const response = await axios.get(subGateApiUrl, {
        params: { gate: gateId }, // Try 'gate_id' if this doesn't work
        headers: { Authorization: `Token ${token}` },
      });

      console.log("Subgate API Response:", response.data);

      setSubGates(prev => ({
        ...prev,
        [gateId]: response.data.results || response.data // Handle paginated responses
      }));
    } catch (error) {
      console.error("Subgate fetch error:", error);
      setError(`Failed to load subgates for gate ${gateId}`);
    } finally {
      setLoadingStates(prev => ({ ...prev, subgates: false }));
    }
  };

  const handleGateCheckboxChange = async (gateId) => {
    const newSelected = selectedGates.includes(gateId)
      ? selectedGates.filter(id => id !== gateId)
      : [...selectedGates, gateId];

    setSelectedGates(newSelected);

    if (!selectedGates.includes(gateId)) {
      if (!subGates[gateId]) {
        await fetchSubGates(gateId);
      }
    }
  };

  const handleSubGateCheckboxChange = (subGateId) => {
    setSelectedSubGates(prev => ({
      ...prev,
      [subGateId]: !prev[subGateId]
    }));
  };

  const handleSelectAllGates = async () => {
    const allGateIds = gates.map(gate => gate.id);
    const isAllSelected = allGateIds.every(id => selectedGates.includes(id));

    if (isAllSelected) {
      setSelectedGates([]);
    } else {
      setSelectedGates(allGateIds);
      for (const gateId of allGateIds) {
        if (!subGates[gateId]) {
          await fetchSubGates(gateId);
        }
      }
    }
  };

  const CheckAllSubgates = (gateId) => {
    window.alert(gateId);
    const updated = { ...selectedSubGates };
    (subGates[gateId] || []).forEach(subGate => {
      updated[subGate.id] = true;
    });
    setSelectedSubGates(updated);
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const formData = {
      name: e.target.name.value,
      sector_code: e.target.sector_code.value.toString(),
      sector_type: e.target.accreditation_type.value.toLowerCase(),
      gate_sectors: selectedGates,
      subgate_sectors: Object.keys(selectedSubGates).filter(id => selectedSubGates[id]),
      active: e.target.sector_status.value === 'active'
    };

    try {
      const token = localStorage.getItem("user-info");
      await axios.post(accredSectorUrl, formData, {
        headers: {
          Authorization: `Token ${token}`,
          'Content-Type': 'application/json'
        }
      });

      // Reset form
      e.target.reset();
      setSelectedGates([]);
      setSelectedSubGates({});
      alert("Accreditation sector created successfully!");
    } catch (error) {
      console.error("Submission error:", error.response?.data || error);
      setError(error.response?.data?.message || error.message);
    }
  };

  return (
    <div className="mt-4">
      <Container fluid>
        <h2>Add Accreditation Card</h2>
        {error && <Alert variant="danger">{error}</Alert>}

        <div className="card p-4 mt-3">
          <Form onSubmit={handleSubmit}>
            {/* Name Field */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    name="name"
                    required
                    placeholder="Sector Name"
                  />
                </Form.Group>
              </Col>
            </Row>

            {/* Type and Code */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Accreditation Type <span className="text-danger">*</span></Form.Label>
                  <Form.Select name="accreditation_type" required>
                    <option value="">Select Type</option>
                    <option value="local">Local</option>
                    <option value="central">Central</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Sector Code <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    name="sector_code"
                    required
                    placeholder="e.g., 001"
                  />
                </Form.Group>
              </Col>
            </Row>

            {/* Gates Selection */}
            <div className="mb-4">
              <div
                className="gate-header mb-2 p-2 bg-light rounded"
                onClick={() => setIsOpen(!isOpen)}
                style={{ cursor: 'pointer' }}
              >
                <h5 className="mb-0">
                  Select Gates ({selectedGates.length} selected)
                  <span className="float-end">{isOpen ? '▲' : '▼'}</span>
                </h5>
              </div>

              {isOpen && (
                <div className="gate-selection p-3 border rounded">
                  {loadingStates.gates ? (
                    <div>Loading gates...</div>
                  ) : (
                    <>
                      <Row className="align-items-center mb-2">
                        <Col xs="auto">
                          <button type="button" className="btn btn-primary" onClick={handleSelectAllGates}>
                            Select All Gates
                          </button>
                        </Col>
                      </Row>
                      <Row>
                        {gates.map(gate => (
                          <Col md={4} key={gate.id} className="mb-2">
                            <Form.Check
                              type="checkbox"
                              id={`gate-${gate.id}`}
                              label={gate.gate_name}
                              checked={selectedGates.includes(gate.id)}
                              onChange={() => handleGateCheckboxChange(gate.id)}
                            />
                          </Col>
                        ))}
                      </Row>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Subgates Selection */}
            <div className="mb-4">
              <div
                className="subgate-header mb-2 p-2 bg-light rounded"
                onClick={() => setIsSubOpen(!isSubOpen)}
                style={{ cursor: 'pointer' }}
              >
                <h5 className="mb-0">
                  Select Subgates ({Object.values(selectedSubGates).filter(Boolean).length} selected)
                  <span className="float-end">{isSubOpen ? '▲' : '▼'}</span>
                </h5>
              </div>

              {isSubOpen && (
                <div className="subgate-selection p-3 border rounded">
                  {loadingStates.subgates ? (
                    <div>Loading subgates...</div>
                  ) : (
                    <Row>
                      {selectedGates.map(gateId => (

                        <Col xs={12} key={gateId} className="mb-3">
                          <h6>{gates.find(g => g.id === gateId)?.gate_name} Subgates</h6>
                          <button type="button" className="btn btn-sm btn-primary" onClick={() => CheckAllSubgates(gateId)}>check all subgates</button>
                          <Row>
                            {(subGates[gateId] || []).map(subGate =>(
                              <Col md={4} key={subGate.id} className="mb-2"> 
                                <Form.Check
                                  type="checkbox"
                                  id={`sub-${subGate.id}`}
                                  label={subGate.subgate_name}
                                  checked={!!selectedSubGates[subGate.id]}
                                  onChange={() => handleSubGateCheckboxChange(subGate.id)}
                                />
                              </Col>
                            ))}
                          </Row>
                        </Col>
                      ))}
                    </Row>
                  )}
                </div>
              )}
            </div>

            {/* Status and Submit */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-4">
                  <Form.Label>Status <span className="text-danger">*</span></Form.Label>
                  <Form.Select name="sector_status" required>
                    <option value="">Select Status</option>
                    <option value="active">Active</option>
                    <option value="deactive">Deactive</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <div className="d-flex gap-3">
              <Button variant="primary" type="submit" disabled={loadingStates.subgates}>
                {loadingStates.subgates ? 'Submitting...' : 'Submit'}
              </Button>
              <Button variant="secondary" type="reset">Reset</Button>
            </div>
          </Form>
        </div>
      </Container>
    </div>
  );
}

export default Accred_sector;