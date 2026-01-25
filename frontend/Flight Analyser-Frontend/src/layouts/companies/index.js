import React from "react";

// @mui material components
import Grid from "@mui/material/Grid";
import CircularProgress from "@mui/material/CircularProgress";

// Vision UI Dashboard React components
import VuiBox from "components/VuiBox";
import VuiTypography from "components/VuiTypography";

// Layout components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// Custom components
import Table from "layouts/companies/components/Table";

// Custom hook
import useCarrierStats from "hooks/useCarrierStats";

function Companies() {
    const {
        punctualData,
        delayedData,
        cancelledData,
        onTimeData,
        isLoading,
        isConnected
    } = useCarrierStats({
        refreshInterval: 5000
    });

    // Format data for most punctual airlines (lowest delayed_pct)
    const formatPunctualData = (data) => {
        const columns = [
            { name: "carrier", align: "left" },
            { name: "on_time_pct", align: "center" },
            { name: "total_flights", align: "center" },
        ];

        const rows = data.map((item) => {
            const onTimePct = (1 - item.delayed_pct) * 100;
            return {
                carrier: (
                    <VuiBox display="flex" alignItems="center">
                        <VuiTypography pl="16px" color="white" variant="button" fontWeight="medium">
                            {item.carrier}
                        </VuiTypography>
                    </VuiBox>
                ),
                on_time_pct: (
                    <VuiTypography variant="button" color="success" fontWeight="bold">
                        {onTimePct.toFixed(2)}%
                    </VuiTypography>
                ),
                total_flights: (
                    <VuiTypography variant="button" color="text" fontWeight="regular">
                        {item.total.toLocaleString()}
                    </VuiTypography>
                ),
            };
        });

        return { columns, rows };
    };

    // Format data for most delayed airlines (highest delayed_pct)
    const formatDelayedData = (data) => {
        const columns = [
            { name: "carrier", align: "left" },
            { name: "delayed_flights", align: "center" },
            { name: "delayed_pct", align: "center" },
        ];

        const rows = data.map((item) => ({
            carrier: (
                <VuiBox display="flex" alignItems="center">
                    <VuiTypography pl="16px" color="white" variant="button" fontWeight="medium">
                        {item.carrier}
                    </VuiTypography>
                </VuiBox>
            ),
            delayed_flights: (
                <VuiTypography variant="button" color="white" fontWeight="bold">
                    {item.delayed.toLocaleString()}
                </VuiTypography>
            ),
            delayed_pct: (
                <VuiTypography variant="button" color="error" fontWeight="regular">
                    {(item.delayed_pct * 100).toFixed(2)}%
                </VuiTypography>
            ),
        }));

        return { columns, rows };
    };

    // Format data for highest cancellation rate
    const formatCancelledData = (data) => {
        const columns = [
            { name: "carrier", align: "left" },
            { name: "cancelled_flights", align: "center" },
            { name: "cancelled_pct", align: "center" },
        ];

        const rows = data.map((item) => ({
            carrier: (
                <VuiBox display="flex" alignItems="center">
                    <VuiTypography pl="16px" color="white" variant="button" fontWeight="medium">
                        {item.carrier}
                    </VuiTypography>
                </VuiBox>
            ),
            cancelled_flights: (
                <VuiTypography variant="button" color="white" fontWeight="bold">
                    {item.cancelled.toLocaleString()}
                </VuiTypography>
            ),
            cancelled_pct: (
                <VuiTypography variant="button" color="error" fontWeight="regular">
                    {(item.cancelled_pct * 100).toFixed(2)}%
                </VuiTypography>
            ),
        }));

        return { columns, rows };
    };

    // Format data for most reliable airlines (lowest cancellation rate)
    const formatOnTimeData = (data) => {
        const columns = [
            { name: "carrier", align: "left" },
            { name: "cancellation_rate", align: "center" },
            { name: "total_flights", align: "center" },
        ];

        const rows = data.map((item) => ({
            carrier: (
                <VuiBox display="flex" alignItems="center">
                    <VuiTypography pl="16px" color="white" variant="button" fontWeight="medium">
                        {item.carrier}
                    </VuiTypography>
                </VuiBox>
            ),
            cancellation_rate: (
                <VuiTypography variant="button" color="success" fontWeight="bold">
                    {(item.cancelled_pct * 100).toFixed(2)}%
                </VuiTypography>
            ),
            total_flights: (
                <VuiTypography variant="button" color="text" fontWeight="regular">
                    {item.total.toLocaleString()}
                </VuiTypography>
            ),
        }));

        return { columns, rows };
    };

    // Format tables only if we have data
    const punctualTable = punctualData.length > 0 ? formatPunctualData(punctualData) : { columns: [], rows: [] };
    const delayedTable = delayedData.length > 0 ? formatDelayedData(delayedData) : { columns: [], rows: [] };
    const cancelledTable = cancelledData.length > 0 ? formatCancelledData(cancelledData) : { columns: [], rows: [] };
    const onTimeTable = onTimeData.length > 0 ? formatOnTimeData(onTimeData) : { columns: [], rows: [] };

    if (isLoading) {
        return (
            <DashboardLayout>
                <DashboardNavbar />
                <VuiBox
                    py={3}
                    display="flex"
                    justifyContent="center"
                    alignItems="center"
                    minHeight="400px"
                >
                    <CircularProgress color="info" />
                    <VuiTypography color="white" ml={2}>Loading carrier statistics...</VuiTypography>
                </VuiBox>
                <Footer />
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <DashboardNavbar />
            <VuiBox py={3}>
                {!isConnected && (
                    <VuiBox mb={2} p={2} sx={{ backgroundColor: "warning.main", borderRadius: "8px" }}>
                        <VuiTypography color="white" variant="caption">
                            Reconnecting to server...
                        </VuiTypography>
                    </VuiBox>
                )}

                {/* First Row - On-Time Performance */}
                <Grid container spacing={3} mb={3}>
                    <Grid item xs={12} md={6}>
                        {punctualTable.rows.length > 0 ? (
                            <Table
                                title="Most Punctual Airlines"
                                description="Airlines with the highest on-time performance"
                                columns={punctualTable.columns}
                                rows={punctualTable.rows}
                            />
                        ) : (
                            <VuiBox p={3}>
                                <VuiTypography color="white">No punctual data available</VuiTypography>
                            </VuiBox>
                        )}
                    </Grid>

                    <Grid item xs={12} md={6}>
                        {delayedTable.rows.length > 0 ? (
                            <Table
                                title="Airlines with Most Delays"
                                description="Highest percentage of delayed flights"
                                columns={delayedTable.columns}
                                rows={delayedTable.rows}
                            />
                        ) : (
                            <VuiBox p={3}>
                                <VuiTypography color="white">No delayed data available</VuiTypography>
                            </VuiBox>
                        )}
                    </Grid>
                </Grid>

                {/* Second Row - Cancellation Performance */}
                <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                        {cancelledTable.rows.length > 0 ? (
                            <Table
                                title="Highest Cancellation Rates"
                                description="Airlines with the most cancelled flights"
                                columns={cancelledTable.columns}
                                rows={cancelledTable.rows}
                            />
                        ) : (
                            <VuiBox p={3}>
                                <VuiTypography color="white">No cancellation data available</VuiTypography>
                            </VuiBox>
                        )}
                    </Grid>

                    <Grid item xs={12} md={6}>
                        {onTimeTable.rows.length > 0 ? (
                            <Table
                                title="Most Reliable Airlines"
                                description="Lowest cancellation rates"
                                columns={onTimeTable.columns}
                                rows={onTimeTable.rows}
                            />
                        ) : (
                            <VuiBox p={3}>
                                <VuiTypography color="white">No reliability data available</VuiTypography>
                            </VuiBox>
                        )}
                    </Grid>
                </Grid>
            </VuiBox>
            <Footer />
        </DashboardLayout>
    );
}

export default Companies;