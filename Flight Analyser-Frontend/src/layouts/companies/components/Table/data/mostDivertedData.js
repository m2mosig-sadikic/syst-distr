const mostDivertedData = () => {
    return {
        columns: [
            { name: "Airline", align: "left" },
            { name: "Diverted Flights", align: "center" },
        ],
        rows: [
            { Airline: "United Airlines", "Diverted Flights": "340" },
            { Airline: "Delta Airlines", "Diverted Flights": "320" },
            { Airline: "American Airlines", "Diverted Flights": "300" },
            { Airline: "Southwest Airlines", "Diverted Flights": "270" },
            { Airline: "JetBlue", "Diverted Flights": "250" },
            { Airline: "Spirit Airlines", "Diverted Flights": "230" },
            { Airline: "Alaska Airlines", "Diverted Flights": "220" },
            { Airline: "Frontier Airlines", "Diverted Flights": "210" },
            { Airline: "Hawaiian Airlines", "Diverted Flights": "200" },
            { Airline: "Allegiant Air", "Diverted Flights": "190" },
        ],
    };
};

export default mostDivertedData;
