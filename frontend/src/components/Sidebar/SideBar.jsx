import { NavLink } from "react-router-dom";
import React, { useEffect, useState } from "react";
import {
  FaBars,
  FaHome,
   FaRegIdCard ,
  FaUser,
  FaUserPlus,
  FaCogs,
  FaIdCard,
  FaBaseballBall,
  FaTicketAlt,
} from "react-icons/fa";
import { BiAnalyse } from "react-icons/bi";
import { IoMdPhonePortrait } from "react-icons/io";
import {
  AiFillBuild,
  AiOutlineLogout,
  AiTwotoneFileExclamation,
} from "react-icons/ai";
import { AnimatePresence, motion } from "framer-motion";
import SidebarMenu from "./SidebarMenu";

const SideBar = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 992) {
        setIsOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const toggleSidebar = () => {
    setIsOpen((prevIsOpen) => !prevIsOpen);
  };

  const showAnimation = {
    hidden: {
      width: 0,
      opacity: 0,
      transition: {
        duration: 0.5,
      },
    },
    show: {
      opacity: 1,
      width: "auto",
      transition: {
        duration: 0.5,
      },
    },
  };

  const routes = [
    {
      path: "/",
      name: "Dashboard",
      icon: (
        <FaHome
          className={`icon-dashboard ${!isOpen ? "icon-shift-left" : ""}`}
          style={{ color: "black" }}
        />
      ),
    },
    {
      path: "/Livelogs",
      name: "Live Logs",
      icon: (
        <FaUser
          className={`icon-dashboard ${!isOpen ? "icon-shift-left" : ""}`}
          style={{ color: "black" }}
        />
      ),
      subRoutes: [
        { path: "/ticket-live-logs", name: "Ticket Live Logs" },
        { path: "/staff-live-logs", name: "Staff-live-logs" },
        { path: "/motion-imajes-logs", name: "Motion images logs" },
      ],
    },
    {
      path: "/pavilion",
      name: "Pavilion",
      icon: (
        <AiFillBuild
          className={`icon-dashboard ${!isOpen ? "icon-shift-left" : ""}`}
          style={{ color: "black" }}
        />
      ),
      subRoutes: [
        { path: "/add-pavilion", name: "Add-Pavilion" },
        { path: "/manage-Pavilion", name: "Manage-Pavilion" },
      ],
    },
    {
      path: "/Operator",
      name: "Gates",
      icon: (
        <BiAnalyse
          className={`icon-dashboard ${!isOpen ? "icon-shift-left" : ""}`}
          style={{ color: "black" }}
        />
      ),
      subRoutes: [
        { path: "/add-gates", name: "Add-Gate" },
        { path: "/manage-Gate", name: "Manage-Gate" },
        { path: "/add-sub-Gate", name: "Add Sub-Gate" },
        { path: "/manage-sub-Gate", name: "Manage-Sub-Gate" },
        { path: "/ticket-sectors", name: "Ticket-Sectors" },
        { path: "/manage-ticket-sectors", name: "Manage Ticket Sectors" },
        { path: "/Accred-sectors", name: "Accred. Sector" },
        { path: "/Manage-Accred-sectors", name: "Manage Accred. Sector" },
      ],
    },
    {
      path: "/machines",
      name: "Machines",
      icon: (
        <FaCogs
          className={`icon-dashboard ${!isOpen ? "icon-shift-left" : ""}`}
          style={{ color: "black" }}
        />
      ),
      subRoutes: [
        { path: "/add-machines", name: "Add-machines" },
        { path: "/manage-machines", name: "Manage-machines" },
        { path: "/add-sub-machines", name: "Add Sub-machines" },
        { path: "/manage-sub-machines", name: "Manage-Sub-machines" },
      ],
    },
    {
      path: "/devices",
      name: "Devices",
      icon: (
        <IoMdPhonePortrait
          className={`icon-dashboard ${!isOpen ? "icon-shift-left" : ""}`}
          style={{ color: "black" }}
        />
      ),
      subRoutes: [
        { path: "/add-Devices", name: "Add-Devices" },
        { path: "/manage-Devices", name: "Manage-Devices" },
        { path: "/add-sub-Devices", name: "Add Sub-Devices" },
        { path: "/manage-sub-Devices", name: "Manage-Sub-Devices" },
      ],
    },
    {
      path: "/matches",
      name: "Matches",
      icon: (
        <FaBaseballBall
          className={`icon-dashboard ${!isOpen ? "icon-shift-left" : ""}`}
          style={{ color: "black" }}
        />
      ),
      subRoutes: [
        { path: "/Register-New-Matches", name: "Register New Matches" },
        { path: "/manage-Matches", name: "Manage-Matches" },
      ],
    },
    
    {
      path: "/Accred_card",
      name: "Accred. Card",
      icon: (
        <FaRegIdCard
          className={`icon-dashboard ${!isOpen ? "icon-shift-left" : ""}`}
          style={{ color: "black" }}
        />
      ),
      subRoutes: [
        { path: "/Accred-card", name: "Add Accred. Card" },
        // { path: "/Manage-Accred-card", name: "Manage-Accred-card" },
      ],
    },

    {
      path: "/Tickets",
      name: "Tickets",
      icon: (
        <FaTicketAlt
          className={`icon-dashboard ${!isOpen ? "icon-shift-left" : ""}`}
          style={{ color: "black" }}
        />
      ),
      subRoutes: [
        { path: "/dump-tickets", name: "Dump Tickets" },
        // { path: "/Saved-tickets", name: "Saved Tickets" },
      ],
    },
    {
      path: "/reports",
      name: "Report",
      icon: (
        <AiTwotoneFileExclamation
          className={`icon-dashboard ${!isOpen ? "icon-shift-left" : ""}`}
          style={{ color: "black" }}
        />
      ),
    },
    {
      path: "/register-user",
      name: "Register User",
      icon: (
        <FaUserPlus
          className={`icon-dashboard ${!isOpen ? "icon-shift-left" : ""}`}
          style={{ color: "black" }}
        />
      ),
    },
    {
      path: "/signout",
      name: "Logout",
      icon: (
        <AiOutlineLogout
          className={`icon-dashboard ${!isOpen ? "icon-shift-left" : ""}`}
          style={{ color: "black" }}
        />
      ),
    },
  ];

  return (
    <>
      <div className="main-container">
        <motion.div
          className={`sidebar ${isOpen ? "sidebar-open" : "sidebar-closed"}`}
        >
          <div className="top_section">
            <AnimatePresence>
              {isOpen && (
                <motion.h1
                  variants={showAnimation}
                  initial="hidden"
                  animate="show"
                  exit="hidden"
                  className="logo"
                >
                  <img
                    style={{ marginLeft: "10px", width: "90%" }}
                    src="logo-bg.png"
                    className="img-thumbnail"
                    alt="Cinque Terre/"
                  ></img>
                </motion.h1>
              )}
            </AnimatePresence>
            <div className="bars">
              <FaBars
                onClick={toggleSidebar}
                style={{ color: "black", cursor: "pointer" }}
              />
            </div>
          </div>
          <section
            // style={{ fontSize: "23px" }}
            style={{ paddingLeft: "20px", fontSize: "23px" }}
            className="routes"
          >
            {routes.map((route, index) => {
              if (route.subRoutes) {
                return (
                  <SidebarMenu
                    setIsOpen={setIsOpen}
                    route={route}
                    showAnimation={showAnimation}
                    isOpen={isOpen}
                    key={index}
                  />
                );
              }
              return (
                <NavLink
                  to={route.path}
                  key={index}
                  className="link"
                  activeClassName="active"
                >
                  <div className="icon-text-padding">
                    <div className="icon">{route.icon}</div>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          variants={showAnimation}
                          initial="hidden"
                          animate="show"
                          exit="hidden"
                          className="link_text"
                          style={{ color: "black", fontSize: "17px"}} // Apply black color to link text
                        >
                          {route.name}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </NavLink>
              );
            })}
          </section>
        </motion.div>
        <main>{children}</main>
      </div>
    </>
  );
};

export default SideBar;
