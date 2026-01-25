import Dashboard from "layouts/dashboard";

import { GoClockFill } from "react-icons/go";
import { IoStatsChart } from "react-icons/io5";
import { IoMdAirplane } from "react-icons/io";

// Note: Companies and Delays are now lazy loaded in App.js
// We just need to reference them here for the sidebar menu

const routes = [
  {
    type: "collapse",
    name: "Dashboard",
    key: "dashboard",
    route: "/dashboard",
    icon: <IoMdAirplane size="15px" color="inherit" />,
    component: Dashboard, // Directly imported - loads immediately
    noCollapse: true,
  },
  {
    type: "collapse",
    name: "Companies",
    key: "companies",
    route: "/companies",
    icon: <IoStatsChart size="15px" color="inherit" />,
    component: null, // Lazy loaded in App.js
    noCollapse: true,
  },
  {
    type: "collapse",
    name: "Delays",
    key: "delays",
    route: "/delays",
    icon: <GoClockFill size="15px" color="inherit" />,
    component: null, // Lazy loaded in App.js
    noCollapse: true,
  }
];

export default routes;