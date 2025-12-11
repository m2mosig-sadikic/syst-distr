/*!

=========================================================
* Vision UI Free React - v1.0.0
=========================================================

* Product Page: https://www.creative-tim.com/product/vision-ui-free-react
* Copyright 2021 Creative Tim (https://www.creative-tim.com/)
* Licensed under MIT (https://github.com/creativetimofficial/vision-ui-free-react/blob/master LICENSE.md)

* Design and Coded by Simmmple & Creative Tim

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

*/

// React
import { useState, useEffect } from "react";
import useFlightStats from "hooks/useFlightStats";

// @mui material components
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import { Card, LinearProgress, Stack, Select, MenuItem, FormControl } from "@mui/material";

// Vision UI Dashboard React components
import VuiBox from "components/VuiBox";
import VuiTypography from "components/VuiTypography";
import VuiProgress from "components/VuiProgress";

// Vision UI Dashboard React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import MiniStatisticsCard from "examples/Cards/StatisticsCards/MiniStatisticsCard";
import linearGradient from "assets/theme/functions/linearGradient";

// Vision UI Dashboard React base styles
import typography from "assets/theme/base/typography";
import colors from "assets/theme/base/colors";


// React icons
import { IoIosArrowDown } from "react-icons/io";
import { IoGlobe } from "react-icons/io5";
import { IoDocumentText } from "react-icons/io5";
import { IoMdAirplane } from "react-icons/io";
import { MdOutlineAirplanemodeInactive } from "react-icons/md";
import { TbRouteAltRight } from "react-icons/tb";

// Data
import LineChart from "examples/Charts/LineCharts/LineChart";
import BarChart from "examples/Charts/BarCharts/BarChart";
import { lineChartDataDashboard } from "layouts/dashboard/data/lineChartData";
import { lineChartOptionsDashboard } from "layouts/dashboard/data/lineChartOptions";
import { barChartDataDashboard } from "layouts/dashboard/data/barChartData";
import { barChartOptionsDashboard } from "layouts/dashboard/data/barChartOptions";

function Dashboard() {
  const { gradients } = colors;
  const { cardContent } = gradients;
  const [selectedCity, setSelectedCity] = useState("New York");
  const [selectedMonth, setSelectedMonth] = useState("January");
  const { stats, isConnected } = useFlightStats();

  // Format numbers with commas
  const formatNumber = (num) => {
    return num.toLocaleString();
  };

  const popularCities = [
    "New York",
    "Los Angeles",
    "Chicago",
    "Houston",
    "Phoenix",
    "Philadelphia",
    "San Antonio",
    "San Diego",
    "Dallas",
    "San Jose",
    "Austin",
    "Jacksonville",
    "Fort Worth",
    "Columbus",
    "Charlotte",
    "San Francisco",
    "Indianapolis",
    "Seattle",
    "Denver",
    "Washington DC",
    "Boston",
    "Nashville",
    "Detroit",
    "Portland",
    "Las Vegas",
    "Memphis",
    "Louisville",
    "Baltimore",
    "Milwaukee",
    "Albuquerque"
  ];

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ];

  const handleCityChange = (event) => {
    setSelectedCity(event.target.value);
  };

  const handleMonthChange = (event) => {
    setSelectedMonth(event.target.value);
  };

  // Data for flights by day of week
  const barChartDataWeekly = [
    {
      name: "Flights",
      data: [820, 950, 880, 920, 1050, 1150, 890],
    },
  ];

  const barChartOptionsWeekly = {
    chart: {
      toolbar: {
        show: false,
      },
    },
    tooltip: {
      style: {
        fontSize: "10px",
        fontFamily: "Plus Jakarta Display",
      },
      onDatasetHover: {
        style: {
          fontSize: "10px",
          fontFamily: "Plus Jakarta Display",
        },
      },
      theme: "dark",
    },
    xaxis: {
      categories: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      show: true,
      labels: {
        show: true,
        style: {
          colors: "#fff",
          fontSize: "11px",
          fontFamily: "Plus Jakarta Display",
        },
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },
    yaxis: {
      show: true,
      color: "#fff",
      labels: {
        show: true,
        style: {
          colors: "#fff",
          fontSize: "10px",
          fontFamily: "Plus Jakarta Display",
        },
      },
    },
    grid: {
      show: false,
    },
    fill: {
      colors: "#0075FF",
    },
    dataLabels: {
      enabled: false,
    },
    plotOptions: {
      bar: {
        borderRadius: 8,
        columnWidth: "40px",
      },
    },
    responsive: [
      {
        breakpoint: 768,
        options: {
          plotOptions: {
            bar: {
              borderRadius: 0,
            },
          },
        },
      },
    ],
  };

  // Add safety checks for chart data
  if (!lineChartDataDashboard || !barChartDataDashboard) {
    return (
      <DashboardLayout>
        <DashboardNavbar />
        <VuiBox py={3}>
          <VuiTypography color="white">Loading chart data...</VuiTypography>
        </VuiBox>
        <Footer />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <VuiBox py={3}>
        <VuiBox mb={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
              <MiniStatisticsCard
                title={{ text: "Total Flights", fontWeight: "regular" }}
                count={formatNumber(stats.total_flights)}
                icon={{ color: "info", component: <IoMdAirplane size="22px" color="white" /> }}
              />
            </Grid>
            <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
              <MiniStatisticsCard
                title={{ text: "Diverted Flights" }}
                count={formatNumber(stats.delayed)}
                icon={{ color: "info", component: <TbRouteAltRight size="22px" color="white" /> }}
              />
            </Grid>
            <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
              <MiniStatisticsCard
                title={{ text: "Cancelled Flights" }}
                count={formatNumber(stats.cancelled)}
                icon={{ color: "info", component: <MdOutlineAirplanemodeInactive size="22px" color="white" /> }}
              />
            </Grid>
          </Grid>
        </VuiBox>
        <VuiBox mb={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} lg={6} xl={7}>
              <Card>
                <VuiBox sx={{ height: "100%" }}>
                  <VuiBox display="flex" alignItems="center" justifyContent="space-between" mb="20px">
                    <VuiTypography variant="lg" color="white" fontWeight="bold">
                      Total Flights by City Overview
                    </VuiTypography>
                    <FormControl sx={{ minWidth: 200 }}>
                      <Select
                        value={selectedCity}
                        onChange={handleCityChange}
                        sx={{
                          color: "white",
                          backgroundColor: "rgba(255, 255, 255, 0.1)",
                          borderRadius: "12px",
                          height: "40px",
                          "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: "rgba(255, 255, 255, 0.2)",
                          },
                          "&:hover .MuiOutlinedInput-notchedOutline": {
                            borderColor: "rgba(255, 255, 255, 0.3)",
                          },
                          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                            borderColor: "#0075FF",
                          },
                          "& .MuiSvgIcon-root": {
                            color: "white",
                          },
                        }}
                        IconComponent={(props) => (
                          <IoIosArrowDown
                            {...props}
                            style={{
                              color: "white",
                              fontSize: "20px",
                              position: "absolute",
                              right: "12px",
                              pointerEvents: "none"
                            }}
                          />
                        )}
                        MenuProps={{
                          PaperProps: {
                            sx: {
                              backgroundColor: "#1a1f37",
                              maxHeight: 300,
                              "& .MuiMenuItem-root": {
                                color: "white",
                                "&:hover": {
                                  backgroundColor: "rgba(0, 117, 255, 0.2)",
                                },
                                "&.Mui-selected": {
                                  backgroundColor: "rgba(0, 117, 255, 0.3)",
                                  "&:hover": {
                                    backgroundColor: "rgba(0, 117, 255, 0.4)",
                                  },
                                },
                              },
                            },
                          },
                        }}
                      >
                        {popularCities.map((city) => (
                          <MenuItem key={city} value={city}>
                            {city}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </VuiBox>
                  <VuiBox sx={{ height: "310px" }}>
                    <LineChart
                      lineChartData={lineChartDataDashboard}
                      lineChartOptions={lineChartOptionsDashboard}
                    />
                  </VuiBox>
                </VuiBox>
              </Card>
            </Grid>
            <Grid item xs={12} lg={6} xl={5}>
              <Card>
                <VuiBox>
                  <VuiBox display="flex" alignItems="center" justifyContent="space-between" mb="20px">
                    <VuiTypography variant="lg" color="white" fontWeight="bold">
                      Top 10 Airports Most Visited
                    </VuiTypography>
                    <FormControl sx={{ minWidth: 150 }}>
                      <Select
                        value={selectedMonth}
                        onChange={handleMonthChange}
                        sx={{
                          color: "white",
                          backgroundColor: "rgba(255, 255, 255, 0.1)",
                          borderRadius: "12px",
                          height: "40px",
                          "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: "rgba(255, 255, 255, 0.2)",
                          },
                          "&:hover .MuiOutlinedInput-notchedOutline": {
                            borderColor: "rgba(255, 255, 255, 0.3)",
                          },
                          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                            borderColor: "#0075FF",
                          },
                          "& .MuiSvgIcon-root": {
                            color: "white",
                          },
                        }}
                        IconComponent={(props) => (
                          <IoIosArrowDown
                            {...props}
                            style={{
                              color: "white",
                              fontSize: "20px",
                              position: "absolute",
                              right: "12px",
                              pointerEvents: "none"
                            }}
                          />
                        )}
                        MenuProps={{
                          PaperProps: {
                            sx: {
                              backgroundColor: "#1a1f37",
                              maxHeight: 300,
                              "& .MuiMenuItem-root": {
                                color: "white",
                                "&:hover": {
                                  backgroundColor: "rgba(0, 117, 255, 0.2)",
                                },
                                "&.Mui-selected": {
                                  backgroundColor: "rgba(0, 117, 255, 0.3)",
                                  "&:hover": {
                                    backgroundColor: "rgba(0, 117, 255, 0.4)",
                                  },
                                },
                              },
                            },
                          },
                        }}
                      >
                        {months.map((month) => (
                          <MenuItem key={month} value={month}>
                            {month}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </VuiBox>
                  <VuiBox
                    mb="24px"
                    height="285px"
                    sx={{
                      background: linearGradient(
                        cardContent.main,
                        cardContent.state,
                        cardContent.deg
                      ),
                      borderRadius: "20px",
                    }}
                  >
                    <BarChart
                      barChartData={barChartDataDashboard}
                      barChartOptions={barChartOptionsDashboard}
                    />
                  </VuiBox>
                </VuiBox>
              </Card>
            </Grid>
          </Grid>
        </VuiBox>

        {/* New Bar Chart: Flights by Day of Week */}
        <VuiBox mb={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} lg={12} xl={12}>
              <Card>
                <VuiBox>
                  <VuiBox mb="20px">
                    <VuiTypography variant="lg" color="white" fontWeight="bold">
                      Flights by Day of Week
                    </VuiTypography>
                  </VuiBox>
                  <VuiBox
                    height="280px"
                    sx={{
                      background: linearGradient(
                        cardContent.main,
                        cardContent.state,
                        cardContent.deg
                      ),
                      borderRadius: "20px",
                      padding: "20px",
                    }}
                  >
                    <BarChart
                      barChartData={barChartDataWeekly}
                      barChartOptions={barChartOptionsWeekly}
                    />
                  </VuiBox>
                </VuiBox>
              </Card>
            </Grid>
          </Grid>
        </VuiBox>
      </VuiBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Dashboard;