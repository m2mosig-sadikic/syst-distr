import VuiBox from "components/VuiBox";
import VuiTypography from "components/VuiTypography";

export default function mostDelayedData() {
    const columns = [
        { name: "company", align: "left" },
        { name: "mean_delay (min)", align: "center" },
    ];

    const rows = [
        { company: "Spirit Airlines", delay: 45 },
        { company: "Frontier", delay: 42 },
        { company: "JetBlue", delay: 39 },
        { company: "Southwest", delay: 37 },
        { company: "American Airlines", delay: 35 },
        { company: "United", delay: 33 },
        { company: "Allegiant", delay: 32 },
        { company: "WestJet", delay: 30 },
        { company: "Air Canada", delay: 28 },
        { company: "Lufthansa", delay: 25 },
    ].map((c) => ({
        company: (
            <VuiBox display="flex" alignItems="center">
                <VuiTypography pl="16px" color="white" variant="button" fontWeight="medium">
                    {c.company}
                </VuiTypography>
            </VuiBox>
        ),
        "mean_delay (min)": (
            <VuiTypography variant="button" color="white" fontWeight="bold">
                {c.delay}
            </VuiTypography>
        ),
    }));

    return { columns, rows };
}
