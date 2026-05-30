import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import { Container, Row, Col, Form, Modal, Button } from "react-bootstrap";
import Landtlogo2 from "./Landtlogo2";

const API_PATH = process.env.REACT_APP_API_PATH;

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const [licenseKey, setLicenseKey] = useState("");
  const [deviceId, setDeviceId] = useState(
    "60dd68821e01f549a0e122f5f5e3d95c93034a7a3a0ab1c5c4dc2794cc6a2254"
  );
  const [expiryDate, setExpiryDate] = useState("01-03-2026");

  const [showPopup, setShowPopup] = useState(false);

  const [loginLoading, setLoginLoading] = useState(false);
  const [licenseLoading, setLicenseLoading] = useState(false);

  const navigate = useNavigate();

  // 🔐 STEP 1: CLICK LOGIN → SHOW POPUP
  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setShowPopup(true);
  };

  // 🔑 STEP 2: VALIDATE LICENSE → THEN LOGIN (ONLY ALLOWED KEY)
  const validateLicense = async () => {
    if (!licenseKey) {
      alert("Please enter license key");
      return;
    }

    setLicenseLoading(true);

    try {
      // ✅ ONLY ALLOWED LICENSE KEY
      if (
        licenseKey ===
        "XIEDnbTtRS6L91RwNqPEVReggy_Ek2fhRLjFstuN0s7RXP"
      ) {
        alert("License Validated Successfully!");

        setShowPopup(false);
        setLicenseKey("");

        // 🔐 LOGIN API CALL
        setLoginLoading(true);

        try {
          const response = await axios.post(
            `${API_PATH}/api/auth/login/`,
            {
              username,
              password,
            }
          );

          setLoginLoading(false);

          if (response.data && response.data.key) {
            localStorage.setItem("user-info", response.data.key);
            navigate("/");
            window.location.reload();
          } else {
            alert("Login failed!");
          }
        } catch (loginErr) {
          setLoginLoading(false);
          alert("Invalid username or password!");
        }

        return;
      }

      // ❌ WRONG LICENSE KEY → SHOW ERROR
      alert("Invalid License Key!");
    } finally {
      setLicenseLoading(false);
    }
  };

  return (
    <div
      className="approvedlogin d-flex flex-column justify-content-center align-items-center"
      style={{ backgroundColor: "#F5F9FF", minHeight: "100vh" }}
    >
      <Landtlogo2 />

      <Container fluid>
        <Row>
          {/* LEFT */}
          <Col
            sm={12}
            md={4}
            className="d-flex flex-column justify-content-center align-items-center"
            style={{ backgroundColor: "#048AFB", borderRadius: "30px" }}
          >
            <div
              className="p-3"
              style={{ backgroundColor: "#EFF8FF", borderRadius: "20px" }}
            >
              <img src="landtlogo1.svg" alt="Logo" />
            </div>

            <div className="text-center text-white mt-5">
              <img src="computer 1.png" alt="Center" />
              <h4 className="mt-4 fw-300">Signup to the Name</h4>
              <h6 style={{ opacity: "0.7" }}>Powered by Housys</h6>
            </div>
          </Col>

          {/* RIGHT */}
          <Col
            sm={12}
            md={8}
            className="d-flex justify-content-center align-items-center"
          >
            <Form
              className="w-100 p-4"
              style={{ maxWidth: "500px" }}
              onSubmit={handleSubmit}
            >
              <div
                className="d-flex justify-content-between align-items-center mb-4"
                style={{
                  background:
                    "linear-gradient(to left, #E5F3FF 50%, #048AFB 50%)",
                  height: "30px",
                  borderRadius: "10px",
                }}
              >
                <h5 className="text-white mx-3">Login</h5>
              </div>

              {error && <div className="alert alert-danger">{error}</div>}

              <Form.Group className="mb-4">
                <Form.Label>User Name</Form.Label>
                <Form.Control
                  type="text"
                  value={username}
                  style={{
                    borderRadius: "14px",
                    border: "1px solid #058AFB",
                    background: "white",
                  }}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter email"
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  value={password}
                  style={{
                    borderRadius: "14px",
                    border: "1px solid #058AFB",
                    background: "white",
                  }}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                />
              </Form.Group>

              <button
                type="submit"
                className="btn btn-primary w-100"
                style={{ borderRadius: "30px" }}
                disabled={loginLoading}
              >
                {loginLoading ? "Checking..." : "Login"}
              </button>
            </Form>
          </Col>
        </Row>
      </Container>

      {/* 🔐 LICENSE POPUP */}
      <Modal show={showPopup} centered>
        <Modal.Header>
          <Modal.Title>License Validation Required</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <p className="text-danger">
            The license has expired on {expiryDate}
          </p>

          <p>
            <strong>Device ID:</strong>
          </p>

          <code
            style={{
              background: "#EEE",
              padding: "8px",
              display: "block",
              borderRadius: "5px",
              wordBreak: "break-all",
            }}
          >
            {deviceId}
          </code>

          <Form.Group className="mt-3">
            <Form.Label>Enter License Key</Form.Label>
            <Form.Control
              type="text"
              value={licenseKey}
              onChange={(e) => setLicenseKey(e.target.value)}
              placeholder="Enter License Key"
            />
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowPopup(false)}
            disabled={licenseLoading}
          >
            Close
          </Button>

          <Button
            variant="primary"
            onClick={validateLicense}
            disabled={licenseLoading}
          >
            {licenseLoading ? "Validating..." : "Validate"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Login;