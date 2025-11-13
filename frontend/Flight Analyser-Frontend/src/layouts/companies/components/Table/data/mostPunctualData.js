import VuiBox from "components/VuiBox";
import VuiTypography from "components/VuiTypography";

export default function mostPunctualData() {
    const columns = [
        { name: "company", align: "left" },
        { name: "mean_delay (min)", align: "center" },
    ];

    const rows = [
        { company: "Qatar Airways", delay: 2 },
        { company: "Singapore Airlines", delay: 3 },
        { company: "Emirates", delay: 4 },
        { company: "ANA", delay: 5 },
        { company: "Japan Airlines", delay: 5 },
        { company: "Air New Zealand", delay: 6 },
        { company: "Finnair", delay: 7 },
        { company: "Cathay Pacific", delay: 7 },
        { company: "Swiss", delay: 8 },
        { company: "Delta", delay: 9 },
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
