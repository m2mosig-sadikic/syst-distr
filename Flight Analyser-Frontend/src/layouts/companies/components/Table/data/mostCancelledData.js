const mostCancelledData = () => {
    return {
        columns: [
            { name: "Airline", align: "left" },
            { name: "Cancelled Flights", align: "center" },
        ],
        rows: [
            { Airline: "American Airlines", "Cancelled Flights": "820" },
            { Airline: "Delta Airlines", "Cancelled Flights": "760" },
            { Airline: "United Airlines", "Cancelled Flights": "720" },
            { Airline: "Southwest Airlines", "Cancelled Flights": "690" },
            { Airline: "JetBlue", "Cancelled Flights": "640" },
            { Airline: "Alaska Airlines", "Cancelled Flights": "580" },
            { Airline: "Spirit Airlines", "Cancelled Flights": "550" },
            { Airline: "Frontier Airlines", "Cancelled Flights": "520" },
            { Airline: "Hawaiian Airlines", "Cancelled Flights": "480" },
            { Airline: "Allegiant Air", "Cancelled Flights": "450" },
        ],
    };
};

export default mostCancelledData;
