import { useNavigate } from "react-router-dom";
import React, { useEffect } from "react";
import axios from "axios";
const Signout = () => {
  const navigate = useNavigate();
  const API_PATH = process.env.REACT_APP_API_PATH;
  useEffect(() => {
    const authToken = localStorage.getItem("user-info");
    if (authToken) {
      // Make a POST request to the logout API
      axios
        .post(`${API_PATH}/api/auth/logout/`, null, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${authToken}`,
          },
        })
        .then((response) => {
          if (response.status === 200) {
            // Successfully logged out on the server
            localStorage.removeItem("user-info");
            navigate("/");
            window.location.reload();
          } else {
            // Handle error cases
            console.error("Failed to logout on the server");
          }
        })
        .catch((error) => {
          console.error("Error occurred while logging out", error);
        });
    } else {
      // If no authToken is present, just navigate to the home page
      navigate("/");
      window.location.reload();
    }
  }, [navigate]);
  return <div>{/* Your signout content here */}</div>;
};
export default Signout;
