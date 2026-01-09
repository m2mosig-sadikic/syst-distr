// React and MUI
import Grid from "@mui/material/Grid";
import { CircularProgress } from "@mui/material";

// Vision UI Components
import VuiBox from "components/VuiBox";
import VuiTypography from "components/VuiTypography";

// Layout and Navbar
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";

// Icons
import { IoWallet, IoBuild } from "react-icons/io5";
import { FaCloudRain, FaShieldAlt, FaPlaneDeparture } from "react-icons/fa";

// Hook
import useMetricCancellationsWS from "hooks/useMetricCancellationsWS";

function Delays() {
    // Fetch delays data from WebSocket
    const { delaysData, isLoading } = useMetricCancellationsWS({
        url: process.env.REACT_APP_WS_URL || "ws://127.0.0.1:8000/ws/number",
    });

    const total = delaysData.reduce((sum, d) => sum + d.value, 0);

    const icons = {
        carrier: <IoWallet color="#fff" size="14px" />,
        weather: <FaCloudRain color="#fff" size="14px" />,
        nas: <FaPlaneDeparture color="#fff" size="14px" />,
        security: <FaShieldAlt color="#fff" size="14px" />,
        late: <IoBuild color="#fff" size="14px" />,
    };

    return (
        <DashboardLayout>
            <DashboardNavbar />
            <VuiBox py={3} sx={{ minHeight: "calc(100vh - 100px)", display: "flex", flexDirection: "column" }}>
                <VuiTypography
                    variant="lg"
                    color="white"
                    fontWeight="bold"
                    mb="5px"
                    px={2}
                >
                    Causes of Flight Delays
                </VuiTypography>

                <VuiTypography
                    variant="button"
                    color="text"
                    fontWeight="regular"
                    px={2}
                    mb="40px"
                >
                    Percentages of total delay time per category
                </VuiTypography>

                {isLoading ? (
                    <VuiBox
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                        sx={{ flex: 1 }}
                    >
                        <VuiTypography color="white">Loading delays data...</VuiTypography>
                    </VuiBox>
                ) : (
                    <Grid container spacing={5} px={2} sx={{ flex: 1 }}>
                        {delaysData.map((delay, index) => {
                            const normalizedValue = (delay.value / total) * 100;

                            return (
                                <Grid item xs={12} sm={6} md={4} lg={4} key={index}>
                                    <VuiBox
                                        display="flex"
                                        flexDirection="column"
                                        justifyContent="center"
                                        alignItems="center"
                                    >
                                        <VuiBox sx={{ position: "relative", display: "inline-flex" }}>
                                            <CircularProgress
                                                variant="determinate"
                                                value={normalizedValue}
                                                size={150}
                                                thickness={4}
                                                sx={{
                                                    color: delay.color || "info.main",
                                                    backgroundColor: "rgba(255, 255, 255, 0.08)",
                                                    borderRadius: "50%",
                                                }}
                                            />
                                            <VuiBox
                                                display="flex"
                                                flexDirection="column"
                                                justifyContent="center"
                                                alignItems="center"
                                                sx={{
                                                    position: "absolute",
                                                    inset: 0,
                                                }}
                                            >
                                                <VuiBox mb="6px">{icons[delay.icon]}</VuiBox>
                                                <VuiTypography color="white" variant="h3" fontWeight="bold">
                                                    {delay.value}%
                                                </VuiTypography>
                                                <VuiTypography
                                                    color="text"
                                                    variant="caption"
                                                    textAlign="center"
                                                >
                                                    {delay.name}
                                                </VuiTypography>
                                            </VuiBox>
                                        </VuiBox>
                                    </VuiBox>
                                </Grid>
                            );
                        })}
                    </Grid>
                )}
            </VuiBox>
        </DashboardLayout>
    );
}

export default Delays;