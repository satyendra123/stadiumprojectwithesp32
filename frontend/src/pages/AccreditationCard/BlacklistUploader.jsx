import React, { useState } from "react";
import axios from "axios";

const BlacklistUploader = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage("");
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);
      const res = await axios.post("/api/blacklist", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setMessage(res.data.message || "File blacklisted successfully!");
    } catch (error) {
      console.error("Upload error:", error);
      setMessage("An error occurred while uploading.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h3>Upload Excel File to Blacklist</h3>
      <div className="mb-3">
        <input
          type="file"
          accept=".xlsx,.xls"
          className="form-control"
          onChange={handleFileChange}
        />
      </div>
      <button
        className="btn btn-danger"
        onClick={handleUpload}
        disabled={uploading}
      >
        {uploading ? "Blacklisting..." : "Blacklist"}
      </button>
      {message && (
        <div className="alert alert-info mt-3" role="alert">
          {message}
        </div>
      )}
     <hr class="border border-primary"></hr>
    </div>
  );
};

export default BlacklistUploader;
