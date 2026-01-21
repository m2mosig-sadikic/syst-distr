// React
import { useState, useMemo, lazy, Suspense } from "react";
import useFlightStats from "hooks/useFlightStats";
import useTop10AirportsByMonthWS from "hooks/useTop10AirportsByMonthWS";
import useAirportFlightsByMonthWS from "hooks/useAirportFlightsByMonthWS";
import useAirportListWS from "hooks/useAirportListWS";
import useDayOfWeekFlightsWS from "hooks/useDayOfWeekFlightsWS";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";

// Vision UI Dashboard React components
import VuiBox from "components/VuiBox";
import VuiTypography from "components/VuiTypography";

// Vision UI Dashboard React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import MiniStatisticsCard from "examples/Cards/StatisticsCards/MiniStatisticsCard";
import linearGradient from "assets/theme/functions/linearGradient";

// Vision UI Dashboard React base styles
import colors from "assets/theme/base/colors";

// React icons
import { IoIosArrowDown } from "react-icons/io";
import { IoMdAirplane } from "react-icons/io";
import { MdOutlineAirplanemodeInactive } from "react-icons/md";
import { TbRouteAltRight } from "react-icons/tb";

// Charts
import { lineChartOptionsDashboard } from "layouts/dashboard/data/lineChartOptions";
const LineChart = lazy(() => import("examples/Charts/LineCharts/LineChart"));
const BarChart = lazy(() => import("examples/Charts/BarCharts/BarChart"));

function Dashboard() {
  const { gradients } = colors;
  const { cardContent } = gradients;

  const [selectedAirport, setSelectedAirport] = useState("ATL");
  const [selectedMonth, setSelectedMonth] = useState("January");

  const { stats } = useFlightStats({ refreshInterval: 5000 });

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
    "December",
  ];

  const { weeklyData, isLoading: weeklyLoading } = useDayOfWeekFlightsWS({
    url:
      window.location.hostname == "localhost" || window.location.hostname == "127.0.0.1"
        ? "ws://127.0.0.1:8000/ws/number"
        : " ws://" + window.location.host + "/ws/number",
    refreshInterval: 5000,
  });

  // Memoize weekly bar chart data
  const barChartDataWeekly = useMemo(
    () => [
      {
        name: "Flights",
        data: weeklyData,
      },
    ],
    [weeklyData]
  );

  const barChartOptionsWeekly = useMemo(
    () => ({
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
    }),
    []
  );

  // Fetch available airports
  const { airports, isLoading: airportsLoading } = useAirportListWS({
    url:
      window.location.hostname == "localhost" || window.location.hostname == "127.0.0.1"
        ? "ws://127.0.0.1:8000/ws/number"
        : " ws://" + window.location.host + "/ws/number",
  });

  // Fetch monthly data for selected airport
  const { monthlyData, isLoading: lineChartLoading } = useAirportFlightsByMonthWS({
    url:
      window.location.hostname == "localhost" || window.location.hostname == "127.0.0.1"
        ? "ws://127.0.0.1:8000/ws/number"
        : " ws://" + window.location.host + "/ws/number",
    selectedAirport,
  });

  // Fetch top 10 airports by month
  const {
    airportCategories,
    airportValues,
    isLoading: barChartLoading,
  } = useTop10AirportsByMonthWS({
    url:
      window.location.hostname == "localhost" || window.location.hostname == "127.0.0.1"
        ? "ws://127.0.0.1:8000/ws/number"
        : " ws://" + window.location.host + "/ws/number",
    selectedMonth,
    sortOrder: "desc",
    topN: 10,
    refreshInterval: 5000,
  });

  const formatNumber = (num) => num.toLocaleString();

  const handleAirportChange = (event) => {
    setSelectedAirport(event.target.value);
  };

  const handleMonthChange = (event) => {
    setSelectedMonth(event.target.value);
  };

  // Memoize line chart data based on WebSocket response
  const lineChartDataDynamic = useMemo(
    () => [
      {
        name: "Arriving flights",
        data: monthlyData,
      },
    ],
    [monthlyData]
  );

  // Memoize bar chart options/data
  const barChartOptionsDynamic = useMemo(
    () => ({
      chart: { toolbar: { show: false } },
      tooltip: {
        style: { fontSize: "10px", fontFamily: "Plus Jakarta Display" },
        onDatasetHover: {
          style: { fontSize: "10px", fontFamily: "Plus Jakarta Display" },
        },
        theme: "dark",
      },
      xaxis: {
        categories: airportCategories,
        show: true,
        labels: {
          show: true,
          style: { colors: "#fff", fontSize: "10px", fontFamily: "Plus Jakarta Display" },
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        show: true,
        labels: {
          show: true,
          style: { colors: "#fff", fontSize: "10px", fontFamily: "Plus Jakarta Display" },
        },
      },
      grid: { show: false },
      colors: ["#ffffff"],
      fill: { type: "solid", opacity: 1 },
      dataLabels: { enabled: false },
      plotOptions: {
        bar: { borderRadius: 8, columnWidth: "12px" },
      },
      responsive: [
        {
          breakpoint: 768,
          options: { plotOptions: { bar: { borderRadius: 0 } } },
        },
      ],
    }),
    [airportCategories]
  );

  const barChartDataDynamic = useMemo(
    () => [{ name: "Average Arrivals", data: airportValues }],
    [airportValues]
  );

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
                icon={{
                  color: "info",
                  component: <MdOutlineAirplanemodeInactive size="22px" color="white" />,
                }}
              />
            </Grid>
          </Grid>
        </VuiBox>

        <VuiBox mb={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} lg={6} xl={7}>
              <Card>
                <VuiBox sx={{ height: "100%" }}>
                  <VuiBox
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    mb="20px"
                  >
                    <VuiTypography variant="lg" color="white" fontWeight="bold">
                      Total Flights by Airport Overview
                    </VuiTypography>

                    <FormControl sx={{ minWidth: 200 }}>
                      <Select
                        value={selectedAirport}
                        onChange={handleAirportChange}
                        disabled={airportsLoading || lineChartLoading}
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
                          "& .MuiSvgIcon-root": { color: "white" },
                        }}
                        IconComponent={(props) => (
                          <IoIosArrowDown
                            {...props}
                            style={{
                              color: "white",
                              fontSize: "20px",
                              position: "absolute",
                              right: "12px",
                              pointerEvents: "none",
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
                                "&:hover": { backgroundColor: "rgba(0, 117, 255, 0.2)" },
                                "&.Mui-selected": {
                                  backgroundColor: "rgba(0, 117, 255, 0.3)",
                                  "&:hover": { backgroundColor: "rgba(0, 117, 255, 0.4)" },
                                },
                              },
                            },
                          },
                        }}
                      >
                        {airports.length > 0 ? (
                          airports.map((airport) => (
                            <MenuItem key={airport} value={airport}>
                              {airport}
                            </MenuItem>
                          ))
                        ) : (
                          <MenuItem value="ATL">ATL</MenuItem>
                        )}
                      </Select>
                    </FormControl>
                  </VuiBox>

                  <VuiBox sx={{ height: "310px", position: "relative" }}>
                    {lineChartLoading && (
                      <VuiBox
                        sx={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: "rgba(0, 0, 0, 0.3)",
                          borderRadius: "20px",
                          zIndex: 10,
                        }}
                      >
                        <VuiTypography color="white">Loading...</VuiTypography>
                      </VuiBox>
                    )}
                    <Suspense fallback={<div>Loading Chart...</div>}>
                      <LineChart
                        key={`line-chart-${selectedAirport}-${monthlyData.join("-")}`}
                        lineChartData={lineChartDataDynamic}
                        lineChartOptions={lineChartOptionsDashboard}
                      />
                    </Suspense>
                  </VuiBox>
                </VuiBox>
              </Card>
            </Grid>

            <Grid item xs={12} lg={6} xl={5}>
              <Card>
                <VuiBox>
                  <VuiBox
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    mb="20px"
                  >
                    <VuiTypography variant="lg" color="white" fontWeight="bold">
                      Top 10 Airports Most Visited
                    </VuiTypography>

                    <FormControl sx={{ minWidth: 150 }}>
                      <Select
                        value={selectedMonth}
                        onChange={handleMonthChange}
                        disabled={barChartLoading}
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
                          "& .MuiSvgIcon-root": { color: "white" },
                        }}
                        IconComponent={(props) => (
                          <IoIosArrowDown
                            {...props}
                            style={{
                              color: "white",
                              fontSize: "20px",
                              position: "absolute",
                              right: "12px",
                              pointerEvents: "none",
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
                                "&:hover": { backgroundColor: "rgba(0, 117, 255, 0.2)" },
                                "&.Mui-selected": {
                                  backgroundColor: "rgba(0, 117, 255, 0.3)",
                                  "&:hover": { backgroundColor: "rgba(0, 117, 255, 0.4)" },
                                },
                              },
                            },
                          },
                        }}
                      >
                        {months.map((m) => (
                          <MenuItem key={m} value={m}>
                            {m}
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
                      position: "relative",
                    }}
                  >
                    {barChartLoading && (
                      <VuiBox
                        sx={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: "rgba(0, 0, 0, 0.3)",
                          borderRadius: "20px",
                          zIndex: 10,
                        }}
                      >
                        <VuiTypography color="white">Loading...</VuiTypography>
                      </VuiBox>
                    )}
                    <Suspense fallback={<div>Loading Chart...</div>}>
                      <BarChart
                        key={`airport-chart-${selectedMonth}-${airportCategories.join("-")}`}
                        barChartData={barChartDataDynamic}
                        barChartOptions={barChartOptionsDynamic}
                      />
                    </Suspense>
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
                      position: "relative",
                    }}
                  >
                    {weeklyLoading && (
                      <VuiBox
                        sx={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: "rgba(0, 0, 0, 0.3)",
                          borderRadius: "20px",
                          zIndex: 10,
                        }}
                      >
                        <VuiTypography color="white">Loading...</VuiTypography>
                      </VuiBox>
                    )}
                    <BarChart
                      key={`weekly-chart-${weeklyData.join("-")}`}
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
