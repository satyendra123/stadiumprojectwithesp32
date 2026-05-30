import React, { useEffect, useState } from "react";
import axios from "axios";

const SectorCheckForm = () => {
  const [sectors, setSectors] = useState([]);
  const [selectedSector, setSelectedSector] = useState("");
  const [limitCheck, setLimitCheck] = useState(false);
  const [sectorCheck, setSectorCheck] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    axios
      .get("http://192.168.8.100:8080/validation/sector")
      .then((response) => {
        console.log(response)
        setSectors(response.data);
      })
      .catch((error) => {
        console.error("Error fetching sectors:", error);
        setMessage("Failed to load sectors.");
      });
  }, []);

  const handleSubmit = () => {
    if (!selectedSector) {
      setMessage("Please select a sector first.");
      return;
    }

    const payload = {
      sector: selectedSector,
      limitCheck,
      sectorCheck,
    };

    // POST to your backend (adjust the endpoint as needed)
    axios
      .post("http://192.168.8.100:8080/validation/apply-checks", payload)
    
      .then((res) => {
        setMessage("Checks applied successfully!");
      })
      .catch((err) => {
        console.error(err);
        setMessage("Error applying checks.");
      });
  };

  return (
    <div className="container mt-5">
      <h4>Select Sector and Apply Checks</h4>

      {/* Dropdown */}
      <div className="mb-3">
        <label htmlFor="sector" className="form-label">
          Select Sector
        </label>
        <select
          className="form-select"
          id="sector"
          value={selectedSector}
          onChange={(e) => setSelectedSector(e.target.value)}
        >
          <option value="">-- Select Sector --</option>
          {sectors.map((sector, index) => (
            <option key={index} value={sector.sector_code}>
              {sector.sector_code}
            </option>
          ))}
        </select>
      </div>

      {/* Checkboxes */}
      {selectedSector && (
        <div className="mb-3">
          <div className="form-check">
            <input
              className="form-check-input"
              type="checkbox"
              id="limitCheck"
              checked={limitCheck}
              onChange={() => setLimitCheck(!limitCheck)}
            />
            <label className="form-check-label" htmlFor="limitCheck">
              Limit Check
            </label>
          </div>
          <div className="form-check">
            <input
              className="form-check-input"
              type="checkbox"
              id="sectorCheck"
              checked={sectorCheck}
              onChange={() => setSectorCheck(!sectorCheck)}
            />
            <label className="form-check-label" htmlFor="sectorCheck">
              Sector Check
            </label>
          </div>
        </div>
      )}

      {/* Submit Button */}
      {selectedSector && (
        <button className="btn btn-primary" onClick={handleSubmit}>
          Submit
        </button>
      )}

      {/* Message */}
      {message && <div className="alert alert-info mt-3">{message}</div>}
    </div>
  );
};

export default SectorCheckForm;
