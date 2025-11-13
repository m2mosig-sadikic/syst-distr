/*!

=========================================================
* Vision UI Free React - v1.0.0
=========================================================

*/

import React from "react";

// @mui material components
import Grid from "@mui/material/Grid";

// Vision UI Dashboard React components
import VuiBox from "components/VuiBox";
import VuiTypography from "components/VuiTypography";

// Layout components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// Custom components
import Table from "layouts/companies/components/Table";
import mostPunctualData from "layouts/companies/components/Table/data/mostPunctualData";
import mostDelayedData from "layouts/companies/components/Table/data/mostDelayedData";
import mostCancelledData from "layouts/companies/components/Table/data/mostCancelledData";
import mostDivertedData from "layouts/companies/components/Table/data/mostDivertedData";

function Companies() {
    const punctual = mostPunctualData();
    const delayed = mostDelayedData();
    const cancelled = mostCancelledData();
    const diverted = mostDivertedData();

    return (
        <DashboardLayout>
            <DashboardNavbar />
            <VuiBox py={3}>

                {/* --- First Row (Punctual + Delayed) --- */}
                <Grid container spacing={3} mb={3}>
                    <Grid item xs={12} md={6}>
                        <Table
                            title="Top 10 Most Punctual Airlines"
                            columns={punctual.columns}
                            rows={punctual.rows}
                        />

                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Table
                            title="Top 10 Most Delayed Airlines"

                            columns={delayed.columns}
                            rows={delayed.rows}
                        />
                    </Grid>
                </Grid>

                {/* --- Second Row (Cancelled + Diverted) --- */}
                <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                        <Table
                            title="Top 10 Airlines with Most Cancelled Flights"

                            columns={cancelled.columns}
                            rows={cancelled.rows}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Table
                            title="Top 10 Airlines with Most Diverted Flights"

                            columns={diverted.columns}
                            rows={diverted.rows}
                        />
                    </Grid>
                </Grid>
            </VuiBox>
            <Footer />
        </DashboardLayout>
    );
}

export default Companies;
