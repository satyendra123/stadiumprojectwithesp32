import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import axios from 'axios';
import "bootstrap/dist/css/bootstrap.min.css";
import "react-circular-progressbar/dist/styles.css";
import "./Dashboard1.css"
import LiveactivityLogs from "./Liveactivitylogs";
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { Modal, Button } from "react-bootstrap";
import imgcircle from "./DashboardImg/image.png";
import list_gate_data from "./DashboardImg/list_gate_data.png";
import ReactApexChart from 'react-apexcharts';
import { Chart as ChartJS, CategoryScale, LinearScale, LineElement, PointElement, Title, Tooltip, Legend } from 'chart.js';
import { Line } from 'react-chartjs-2';
ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Title, Tooltip, Legend);
const Dashboard1 = () => {
  const [scannedTicketsCount, setScannedTicketsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const API_PATH = process.env.REACT_APP_API_PATH;
  useEffect(() => {
    const fetchScannedTicketsCount = async () => {
      try {
        const token = localStorage.getItem("user-info") // Replace with your actual access token
        const response = await axios.get(`${API_PATH}/validation/dashboard`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });
        setScannedTicketsCount(response.data.scanned_tickets_count);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchScannedTicketsCount();
    // Set interval to call the function every 5 seconds
    const interval = setInterval(fetchScannedTicketsCount, 5000);

    // Cleanup function to clear interval when the component unmounts
    return () => clearInterval(interval);
  }, []);

  const [unreachableIPs, setUnreachableIPs] = useState({});

  useEffect(() => {
    const fetchUnreachableIPs = async () => {
      try {
        const response = await axios.get('http://127.0.0.1:5000/ping-devices');
        setUnreachableIPs(response.data.unreachable || {});
      } catch (error) {
        console.error("Failed to fetch unreachable IPs:", error);
      }
    };

    fetchUnreachableIPs();
    const interval = setInterval(fetchUnreachableIPs, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const [totalUnknownTickets, setTotalUnknownTickets] = useState(0);
  const [chartData, setChartData] = useState({
    labels: [
      "00:00", "01:00", "02:00", "03:00", "04:00", "05:00", "06:00", "07:00",
      "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00",
      "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00", "23:00"
    ],
    datasets: [
      {
        label: "Unknown Tickets",
        data: Array(24).fill(0),
        borderColor: "#FF5858",
        backgroundColor: "rgba(255, 88, 88, 0.2)",
        fill: true,
      },
    ],
  });

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: { display: false },
        grid: { display: false }
      },
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(255,255,255,0.1)' }
      }
    },
    plugins: {
      legend: { display: false }
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("user-info");
      if (!token) return;

      try {
        const response = await axios.get(`${API_PATH}/validation/dashboard`, {
          headers: { Authorization: `Token ${token}` },
        });

        // Handle different response formats
        let unknownTickets = response.data.unknown_tickets_count;
        let chartValues = Array(24).fill(0);
        let total = 0;

        if (typeof unknownTickets === 'number') {
          // If backend sends a single number
          total = unknownTickets;
          chartValues = Array(24).fill(unknownTickets);
        } else if (Array.isArray(unknownTickets)) {
          // If backend sends array format
          total = unknownTickets.reduce((sum, num) => sum + Number(num), 0);
          chartValues = unknownTickets.map(Number).slice(0, 24); // Ensure we have exactly 24 numbers
        }

        setTotalUnknownTickets(total);
        setChartData(prev => ({
          ...prev,
          datasets: [{
            ...prev.datasets[0],
            data: chartValues
          }]
        }));

      } catch (error) {
        console.error("Error fetching data:", error);
        // Optional: Set error state here
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const [alreadyUsedCount, setAlreadyUsedCount] = useState(0);
  const token = localStorage.getItem("user-info"); // Assuming token is stored in localStorage

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${API_PATH}/validation/dashboard`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        if (response.data && response.data.already_used_count !== undefined) {
          setAlreadyUsedCount(response.data.already_used_count);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000); // Call every 5 seconds

    return () => clearInterval(interval); // Cleanup function to clear interval on unmount
  }, []);

  const [localCardCount, setLocalCardCount] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${API_PATH}/validation/dashboard`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        if (response.data && response.data.local_card !== undefined) {
          setLocalCardCount(response.data.local_card);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000); // Call every 5 seconds

    return () => clearInterval(interval); // Cleanup function to clear interval on unmount
  }, []);

  const [centralCardCount, setCentralCardCount] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${API_PATH}/validation/dashboard`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        console.log("Full response:", response.data); // 👈 Check what's returned

        if (response.data && response.data.centeral_card !== undefined) {
          setCentralCardCount(response.data.centeral_card);
          // alert(`Central Card Count: ${response.data.centeral_card}`);
        } else {
          console.warn("centeral_card is not present in response");
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };


    fetchData();
    const interval = setInterval(fetchData, 5000); // Call every 5 seconds

    return () => clearInterval(interval); // Cleanup on unmount
  }, []);

  const downloadExcel = () => {
    // Gate-wise data
    const gateData = gateNames.map((gate) => ({
      "Gate Name": gate,
      "Scanned Tickets": Math.floor(Math.random() * 1000) + 100,
    }));

    // Sub Gate-wise data
    const subGateNames = ["P3B", "P3A", "C1", "C3", "N5A", "N5B"];
    const subGateData = subGateNames.map((subGate) => ({
      "Sub Gate Name": subGate,
      "Scanned Tickets": Math.floor(Math.random() * 500) + 50,
    }));

    // Create worksheets
    const gateSheet = XLSX.utils.json_to_sheet(gateData);
    const subGateSheet = XLSX.utils.json_to_sheet(subGateData);

    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, gateSheet, "Gate Wise Data");
    XLSX.utils.book_append_sheet(wb, subGateSheet, "Sub Gate Wise Data");

    // Save file
    XLSX.writeFile(wb, "Scanned_Tickets.xlsx");
  };
  const gateNames = [
    "SOUTH PAVILION(S2)", "SOUTH PAVILION(S4)", "SOUTH PAVILION(S3)", "SOUTH PAVILION(S1)",
    "SOUTH PAVILION(S5A)", "SOUTH PAVILION(S5B)", "PLAYERS PAVILION(P2)", "PLAYERS PAVILION(P4)",
    "CORPORATE PAVILION(C2)", "CORPORATE PAVILION(C)", "CORPORATE PAVILION(C4)", "NORTH PAVILION(N2)",
    "NORTH PAVILION(N4)", "NORTH PAVILION(N3A)", "NORTH PAVILION(N3B)", "GS (EAST) PAVILION(E2)",
    "GS (EAST) PAVILION(E4A)", "GS (EAST) PAVILION(E4B)", "GS (EAST) PAVILION(E5A)", "GS (EAST) PAVILION(E5B)",
    "GS (WEST) PAVILION(W2)", "GS (WEST) PAVILION(W4)", "GS (WEST) PAVILION(W5A)", "GS (WEST) PAVILION (W5B)"
  ];
  const [showModal, setShowModal] = useState(false);
  const cardStyle = {
    height: '240px', // Fixed height for uniformity
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    border: 'none',
    overflow: 'visible', // Ensure no content is hidden
  };
  // const percentage = 66;
  const options = {
    chart: {
      id: "basic-bar",
      toolbar: {
        show: false, // Disables the toolbar/menu
      },
      zoom: {
        enabled: false, // Disables zooming
      },
    },
    xaxis: {
      categories: ['00:00', '01:00', '02:00', '03:00', '04:00', '05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'],
      labels: {
        show: false, // Hides the x-axis labels
      },
    },
  };

  const series = [{
    name: 'series-1',
    data: [30, 40, 35, 50, 49, 60, 70],
  }];
  // Adjust this calculation as needed
  const [percentage, setPercentage] = useState(0);

  useEffect(() => {
    const fetchCapacityData = async () => {
      try {
        const token = localStorage.getItem('user-info'); // Retrieve token from localStorage
        const response = await axios.get(`${API_PATH}/validation/dashboard`, {
          headers: {
            Authorization: `Token ${token}`, // Include token in headers
            'Content-Type': 'application/json',
          },
        });

        if (response.data) {
          const { total_capacity, max_capacity } = response.data;
          if (total_capacity && max_capacity) {
            const calculatedPercentage = (total_capacity / max_capacity) * 100;
            setPercentage(calculatedPercentage);
          } else {
            console.error('Capacity data is missing in the response.');
          }
        }
      } catch (error) {
        console.error('Error fetching capacity data:', error);
      }
    };

    fetchCapacityData();
    const interval = setInterval(fetchCapacityData, 5000); // Call every 5 seconds

    return () => clearInterval(interval); // Cleanup function to clear interval on unmount
  }, []);

  return (
    <div className="container my-4 ">
      <div className="row overallcardindashboard">
        {/* Left Section: 6 Cards */}
        <div className="col-lg-8">
          <div className="row g-3">
            {/* Top Row (3 Cards) */}
            <div className="col-lg-4 col-md-6 col-sm-12">
              <div className="card shadow-sm p-3 totalcapacity" style={{ ...cardStyle, border: "none" }}>
                <h6>Total Capacity</h6>
                <div style={{ maxWidth: "80%", height: "80%", display: "flex", justifyContent: "center", marginLeft: "25px" }}>
                  <CircularProgressbar
                    value={percentage}
                    text={`${percentage}%`}
                    strokeWidth={10}
                    styles={buildStyles({
                      trailColor: "#d6d6d6",
                      textColor: "#000",
                      pathColor: "#2B43FF",
                      strokeLinecap: "butt",
                    })}
                    className="custom-progressbar"
                  />
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6 col-sm-12">
              <div className="card shadow-sm p-3 unknowntickets" style={{ ...cardStyle, border: 'none' }}>
                <h6 className="d-flex justify-content-between">
                  Scanned Tickets
                  <span style={{ fontSize: '1rem', fontWeight: 'bold' }}>
                    <img
                      src={list_gate_data}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setShowModal(true)}
                      alt="Gate Data"
                    />
                  </span>
                </h6>
                <div className="d-flex flex-column justify-content-between h-100">
                  <div>
                    {loading ? (
                      <p>Loading...</p>
                    ) : error ? (
                      <p className="text-danger mb-2">Error: {error}</p>
                    ) : (
                      <>
                        <h2>{scannedTicketsCount.toLocaleString()}</h2>
                        <p className="text-success mb-2">Total tickets scanned till now</p>
                      </>
                    )}
                  </div>
                  <div style={{ height: '120px', marginTop: 'auto' }}>
                    <ReactApexChart options={options} series={series} type="line" height="100%" />
                  </div>
                </div>
              </div>

              {/* Bootstrap Modal */}
              <Modal
                show={showModal}
                onHide={() => setShowModal(false)}
                size="lg"
                style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }} // Slight overlay effect
              >
                <Modal.Header
                  closeButton
                  style={{ backgroundColor: "", color: "#5C636A" }} // Blue header with white text
                >
                  <Modal.Title>Gate-wise Scanned Tickets</Modal.Title>
                </Modal.Header>
                <Modal.Body
                  style={{
                    maxHeight: "400px",
                    overflowY: "auto",
                    backgroundColor: "#f8f9fa", // Light background for better readability
                  }}
                >
                  {/* Main Gate-wise Data */}
                  <div className="row">
                    {gateNames.map((gate, index) => (
                      <div key={index} className="col-md-3 col-sm-6 mb-3">
                        <div
                          className="card p-2 shadow-sm text-center"
                          style={{
                            background: "linear-gradient(to bottom, #2B43FF, #7C87DD)", // Yellow gradient
                            border: "2px solid transparent",
                            borderRadius: "12px",
                            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
                            color: "#333",
                          }}
                        >
                          <h6 style={{ color: "white" }}>{gate}</h6>
                          <p style={{ color: "white", fontWeight: "bold" }}>
                            {Math.floor(Math.random() * 1000) + 100} Tickets
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Sub Gate-wise Data */}
                  <div>
                    <hr />
                    <h5 className="text-success">Sub Gatewise Data</h5>
                    <div className="row">
                      {["P3B", "P3A", "C1", "C3", "N5A", "N5B "].map((subGate, index) => (
                        <div key={index} className="col-md-4 col-sm-6 mb-3">
                          <div
                            className="card p-2 shadow-sm text-center"
                            style={{
                              background: "linear-gradient(to bottom, #4CAF50, #2E7D32)", // Green gradient
                              border: "2px solid transparent",
                              borderRadius: "12px",
                              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
                              color: "white",
                            }}
                          >
                            <h6>{subGate}</h6>
                            <p style={{ fontWeight: "bold", fontSize: "1.1rem" }}>
                              {Math.floor(Math.random() * 500) + 50} Tickets
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Modal.Body>
                <Modal.Footer>
                  <Button variant="success" onClick={downloadExcel}>
                    Download Excel
                  </Button>
                  <Button variant="light" onClick={() => setShowModal(false)}>
                    Close
                  </Button>
                </Modal.Footer>;
              </Modal>
            </div>



            <div className="col-lg-4 col-md-6 col-sm-12">
              <div className="card shadow-sm p-3 unknowntickets" style={{ ...cardStyle, border: 'none' }}>
                <h6 className="d-flex justify-content-between">
                  Unknown Tickets
                  <span style={{ fontSize: "1rem", fontWeight: "bold" }}>
                    <img src={list_gate_data} style={{ cursor: "pointer" }} alt="List Gate Data" />
                  </span>
                </h6>
                <h2 style={{ marginTop: "-16px" }}>{totalUnknownTickets}</h2>
                <h6 style={{ marginTop: "-13px", color: "darkred" }}>Unknown tickets found</h6>
                <div className="chart-container1">
                  <Line data={chartData} options={chartOptions} />
                </div>
              </div>
            </div>

            {/* Bottom Row (3 Cards) */}
            <div className="col-lg-4 col-md-6 col-sm-12">
              <div
                className="card shadow-sm p-3 allreadyusedtickets"
                style={{ ...cardStyle, border: "none" }}
              >
                <h6 className="d-flex justify-content-between">
                  Already Used Ticket
                  <span style={{ fontSize: "1rem", fontWeight: "bold" }}>
                    <img src={list_gate_data} style={{ cursor: "pointer" }} alt="icon" />
                  </span>
                </h6>
                <div
                  style={{
                    maxWidth: "80%",
                    height: "80%",
                    display: "flex",
                    justifyContent: "center",
                    marginLeft: "25px",
                  }}
                >
                  <CircularProgressbar
                    value={alreadyUsedCount}
                    text={`${alreadyUsedCount}`}
                    strokeWidth={11}
                    styles={buildStyles({
                      rotation: 0.25,
                      strokeLinecap: "round",
                      textSize: "16px",
                      pathTransitionDuration: 0.5,
                      pathColor: `rgba(255, 126, 134, ${alreadyUsedCount})`,
                      textColor: "#f88",
                      trailColor: "#d6d6d6",
                    })}
                    className="custom-progressbar"
                  />
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6 col-sm-12">
              {/* <div className="card shadow-sm p-3 localcard" style={{ ...cardStyle, border: "none" }}>
                <h6 className="d-flex justify-content-between">
                  Local Card
                  <span style={{ fontSize: "1rem", fontWeight: "bold" }}>
                    <img src={list_gate_data} style={{ cursor: "pointer" }} alt="icon" />
                  </span>
                </h6>
                <div
                  style={{
                    maxWidth: "80%",
                    height: "80%",
                    display: "flex",
                    justifyContent: "center",
                    marginLeft: "25px",
                  }}
                >
                  <CircularProgressbar
                    value={localCardCount}
                    text={`${localCardCount}`}
                    strokeWidth={11}
                    styles={buildStyles({
                      pathColor: "#12B76A",
                      textColor: "#000",
                      trailColor: "#d6d6d6",
                      strokeLinecap: "round",
                    })}
                    className="custom-progressbar"
                  />
                </div>
              </div> */}
            {/* </div>

            <div className="col-lg-4 col-md-6 col-sm-12"> */}
              <div className="card shadow-sm p-3 localcard" style={{ ...cardStyle, border: "none" }}>
                <h6 className="d-flex justify-content-between">
                  Accred cards
                  {/* Central Card */}
                  <span style={{ fontSize: "1rem", fontWeight: "bold" }}>
                    <img src={list_gate_data} style={{ cursor: "pointer" }} alt="icon" />
                  </span>
                </h6>
                <div
                  style={{
                    maxWidth: "80%",
                    height: "80%",
                    display: "flex",
                    justifyContent: "center",
                    marginLeft: "25px",
                  }}
                >
                  <CircularProgressbar
                    value={centralCardCount}
                    text={`${centralCardCount}`}
                    strokeWidth={11}
                    styles={buildStyles({
                      pathColor: "#1F77B4", // 🔵 Blue color
                      textColor: "#000",
                      trailColor: "#d6d6d6",
                      strokeLinecap: "round",
                    })}
                    className="custom-progressbar"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Right Section: Single Card */}
        <div className="col-lg-4 col-md-12 col-sm-12 freedevices">
          <div
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: "white",
              borderRadius: "10px",
            }}
            className="unique-card shadow-sm p-3 d-flex flex-column justify-content-between"
          >
            <div className="col-12 d-flex justify-content-between align-items-center mb-3 activity-container">
              {/* Left Section: Image and Text */}
              <div className="d-flex align-items-center alignimageandliveactivity">
                <div className="outer-circle1">
                  <img src="expand 1.png" alt="Expand Icon" className="img-fluid" />
                </div>
                <h6 className="mt-1 p-2">Free Device</h6>
              </div>

              {/* Right Section: Button with Three Dots */}
              <div className="d-flex align-items-center">
                <button className="btn btn-link text-decoration-none p-0">
                  <i className="bi bi-three-dots-vertical custom-dot-color"></i>
                </button>
              </div>
            </div>
            <hr />
            <div
              style={{ backgroundColor: "#D3F9D8", borderRadius: "10px", height: "100px" }}
              className="d-flex align-items-center my-3 px-3"
            >
              <div className="me-3">
                <img src={imgcircle} alt="" />
              </div>

              <div className="text-start">
                <p className="mb-0 fw-semibold">Devices Activity</p>
              </div>
            </div>

            <h6 className="recent-alerts-title">Recent Alerts</h6>
            <ul
              className="list-unstyled mb-0"
              style={{
                maxHeight: '250px', // roughly 7 items * ~40px/item
                overflowY: 'auto'
              }}
            >
              {Object.keys(unreachableIPs).length === 0 ? (
                <li className="text-success">All devices are reachable.</li>
              ) : (
                Object.entries(unreachableIPs).map(([ip, name], index) => (
                  <li
                    key={index}
                    className="alert-item d-flex justify-content-around gap-5 align-items-center text-danger"
                  >
                    <span>{ip}</span>
                    <small>{name}</small>
                    <small>unreachable</small>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>

        <LiveactivityLogs />
      </div>
    </div>
  );
};

export default Dashboard1;
