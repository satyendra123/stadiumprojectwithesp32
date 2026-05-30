// import "./App.css";
// import SideBar from "./components/Sidebar/SideBar";
// import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
// import Dashboard from "./pages/Dashboard/Dashboard";
// import Reports from "./pages/Report/Reports";
// import Signout from "./pages/Signout/Signout";
// import TicketsLiveLogs from "./pages/Tickets_Live_Logs/Tickets_Live_Logs";
// function App() {
//     return (
//       <Router>
//         <SideBar>
//           <Routes>
//             <Route path="/" element={<Dashboard />} />
//             <Route path="/ticket-live-logs" element={<TicketsLiveLogs/>} />
//             <Route path="/signout" element={<Signout />} />
//              <Route path="/Reports" element={<Reports />} />
//           </Routes>
//         </SideBar>
//       </Router>
//     );
//   }
// export default App;
import "./App.css";
import React, { useState, useEffect } from 'react';
import SideBar from "./components/Sidebar/SideBar";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard/Dashboard";
import Register from "./pages/Register/Register";
 import Reports from "./pages/Report/Reports";
 import Signout from "./pages/Signout/Signout";
import TicketsLiveLogs from "./pages/Tickets_Live_Logs/Tickets_Live_Logs";
import Login from "./pages/Login/Login";
import StaffLiveLogs from "./pages/Staff-live-logs/StaffLiveLogs";
import MotionImajesLogs from "./pages/Motion-imajes-logs/MotionImajesLogs";
import AddPavilion from "./pages/Pavilion/AddPavilion";
import Managepavailion from "./pages/Pavilion/Managepavailion";
import Addgate from "./pages/Gates/Addgate";
import Managegate from "./pages/Gates/Managegate";
import Addsubgate from "./pages/Gates/Addsubgate";
import Managesubgate from "./pages/Gates/Managesubgate";
import AddSector from "./pages/Gates/AddSector";
import Managesector from "./pages/Gates/Managesector";
import Accred_sector from "./pages/Gates/Accred_sector";
import Manage_Accred_sectors from "./pages/Gates/Manage_Accred_sectors";
import Addmachines from "./pages/Machines/Addmachines";
import Managemachines from "./pages/Machines/Managemachines";
import Addsubmachines from "./pages/Machines/Addsubmachines";
import Managesubmachines from "./pages/Machines/Managesubmachines";
import Add_accreditation_card from "./pages/AccreditationCard/Add_accreditation_card";
import Adddevices from "./pages/Devices/Adddevices";
import Managedevices from "./pages/Devices/Managedevices";
import Addsubdevices from "./pages/Devices/Addsubdevices";
import Managesubdevices from "./pages/Devices/Managesubdevices";
import Manageaccred from "./pages/AccreditationCard/Manageaccred";
import Addstaff from "./pages/AccreditationCard/Addstaff";
import Managestaff from "./pages/AccreditationCard/Managestaff";
import Register_New_Matches from "./pages/Matches/Register_New_Matches";
import Managematches from "./pages/Matches/Managematches";
import DumpTickets from "./pages/Tickets/DumpTickets";
import BlacklistUploader from "./pages/AccreditationCard/BlacklistUploader";
import SectorCheckForm from "./pages/AccreditationCard/SectorCheckForm";
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [tokenChecked, setTokenChecked] = useState(false);
  useEffect(() => {
    const token = localStorage.getItem('user-info');
    setIsLoggedIn(!!token);
    setTokenChecked(true);// Update isLoggedIn based on token existence
  }, []); // Empty dependency array to run only once when the component mounts

  if (!tokenChecked) {
    // You can render a loading indicator or any other UI here
    return <div>Loading...</div>;
  }

  if (!isLoggedIn) {

    return (
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<Login />} />
          <Route path="/ticket-live-logs" element={<Login />} />
          <Route path="/signout" element={<Login />} />
          <Route path="/reports" element={<Login />} />
          <Route path="/register-user" element={<Register/>} />
          <Route path="/staff-live-logs" element={<Login />} />
          <Route path="/motion-imajes-logs" element={<Login />} />
          <Route path="/add-pavilion" element={<Login />} />
          <Route path="/manage-Pavilion" element={<Login />} />
          <Route path="/add-gates" element={<Login/>} />
          <Route path="/manage-Gate" element={<Login/>} />
          <Route path="/add-sub-Gate" element={<Login/>} />
          <Route path="/manage-sub-Gate" element={<Login/>} />
          <Route path="/ticket-sectors" element={<Login/>} />
          <Route path="/manage-ticket-sectors" element={<Login/>} />
          <Route path="/Accred-sectors" element={<Login/>} />
          <Route path="/Manage-Accred-sectors" element={<Login/>} />
          <Route path="/add-machines" element={<Login/>} />
          <Route path="/manage-machines" element={<Login/>} />
          <Route path="/add-sub-machines" element={<Login/>} />
          <Route path="/Manage-sub-machines" element={<Login/>} />
          <Route path="/add-Accreditation-Card" element={<Login/>} />
          <Route path="/add-Devices" element={<Login/>} />
          <Route path="/manage-Devices" element={<Login/>} />
          <Route path="/add-sub-Devices" element={<Login/>} />
          <Route path="/manage-sub-Devices" element={<Login/>} />
          <Route path="/manage-Accreditation-Card" element={<Login/>} />
          <Route path="/add-staff" element={<Login/>} />
          <Route path="/manage-Staff" element={<Login/>} />
          <Route path="/Register-New-Matches" element={<Login/>} />
          <Route path="/manage-Matches" element={<Login/>} />
          <Route path="/manage-Matches" element={<Login/>} />
          <Route path="/dump-tickets" element={<Login/>} />
        </Routes>
      </Router>
    )
  }
  else {
    return (
      <Router>
        <SideBar>
          <Routes>
          <Route path="/" element={<Dashboard />} />
             <Route path="/ticket-live-logs" element={<TicketsLiveLogs/>} />
             <Route path="/signout" element={<Signout />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/register-user" element={<Register/>} />
              <Route path="/staff-live-logs" element={<StaffLiveLogs/>} />
              <Route path="/motion-imajes-logs" element={<MotionImajesLogs/>} />
              <Route path="/add-pavilion" element={<AddPavilion/>} />
              <Route path="/manage-Pavilion" element={<Managepavailion/>}/>
              <Route path="/add-gates" element={<Addgate/>}/>
              <Route path="/manage-Gate" element={<Managegate/>}/>
              <Route path="/add-sub-Gate" element={<Addsubgate/>}/>
              <Route path="/manage-sub-Gate" element={<Managesubgate/>}/>
              <Route path="/ticket-sectors" element={<AddSector/>}/>
              <Route path="/manage-ticket-sectors" element={<Managesector/>}/>
              <Route path="/Accred-sectors" element={<Accred_sector/>}/>
              <Route path="/Manage-Accred-sectors" element={<Manage_Accred_sectors/>}/>
              <Route path="/add-machines" element={<Addmachines/>} />
              <Route path="/add-sub-machines" element={<Addsubmachines/>} />
              <Route path="/manage-machines" element={<Managemachines/>} />
              <Route path="/manage-sub-machines" element={<Managesubmachines/>} />
              <Route path="/add-Accreditation-Card" element={<Add_accreditation_card/>} />
              <Route path="/add-Devices" element={<Adddevices/>} />
              <Route path="/manage-Devices" element={<Managedevices/>} />
              <Route path="/add-sub-Devices" element={<Addsubdevices/>} />
              <Route path="/manage-sub-Devices" element={<Managesubdevices/>} />
              <Route path="/manage-Accreditation-Card" element={<Manageaccred/>} />
              <Route path="/add-staff" element={<Addstaff/>} />
              <Route path="/manage-Staff" element={<Managestaff/>} />
              <Route path="/Register-New-Matches" element={<Register_New_Matches/>} />
              <Route path="/manage-Matches" element={<Managematches/>} />
              <Route path="/Accred-card" element={<Add_accreditation_card/>} />
              <Route path="/Manage-Accred-card" element={<Manageaccred/>} />
              <Route path="/dump-tickets" element={<DumpTickets/>} />
              
          {/*<Route path="/sectorcheck" element={<SectorCheckForm />} />*/}
          <Route path="/blacklist-uploader" element={<BlacklistUploader />} />
          </Routes>
        </SideBar>
      </Router>
    );
  }
}
export default App;


