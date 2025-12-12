db = db.getSiblingDB("flights");  // create/use database "mydb"

db.stats_global.insertOne({"total_flights": 3000, "cancelled": 2000, "delayed": 1000});
db.cancellations.insertOne({"cause": "A", "count": 2000 });
db.cancellations.insertOne({"cause": "B", "count": 1000 });
db.cancellations.insertOne({"cause": "C", "count": 900 });
db.day_of_week.insertOne({1: 1000, 2: 1000, 3: 1000, 4: 2000, 5: 1000, 6: 2000, 7: 1000});

db.carriers.insertMany([
    {"carrier": "WN", "total": 1200, "cancelled": 40, "delayed": 280},
    {"carrier": "AA", "total": 1500, "cancelled": 50, "delayed": 300},
    {"carrier": "DL", "total": 1300, "cancelled": 60, "delayed": 250},
    {"carrier": "UA", "total": 1100, "cancelled": 30, "delayed": 200},
    {"carrier": "SW", "total": 1400, "cancelled": 45, "delayed": 270},
    {"carrier": "JB", "total": 1250, "cancelled": 35, "delayed": 220},
    {"carrier": "FR", "total": 1600, "cancelled": 70, "delayed": 400},
    {"carrier": "LH", "total": 1000, "cancelled": 20, "delayed": 150},
    {"carrier": "AF", "total": 900,  "cancelled": 25, "delayed": 120},
    {"carrier": "BA", "total": 1150, "cancelled": 30, "delayed": 180},
    {"carrier": "EK", "total": 1350, "cancelled": 40, "delayed": 260},
    {"carrier": "QR", "total": 1450, "cancelled": 55, "delayed": 310}
  ]);

db.airports_monthly.insertMany([
  {"year": 2023, "month": 1, "airport": "ATL", "arrivals": 1200},
  {"year": 2023, "month": 1, "airport": "JFK", "arrivals": 1100},
  {"year": 2023, "month": 1, "airport": "LAX", "arrivals": 1000},
  {"year": 2023, "month": 1, "airport": "ORD", "arrivals": 950},
  {"year": 2023, "month": 1, "airport": "DFW", "arrivals": 1020},
  {"year": 2023, "month": 1, "airport": "DEN", "arrivals": 980},
  {"year": 2023, "month": 1, "airport": "SFO", "arrivals": 990},
  {"year": 2023, "month": 1, "airport": "SEA", "arrivals": 970},
  {"year": 2023, "month": 1, "airport": "MIA", "arrivals": 1010},
  {"year": 2023, "month": 1, "airport": "BOS", "arrivals": 960},

  {"year": 2022, "month": 1, "airport": "ATL", "arrivals": 1150},
  {"year": 2022, "month": 1, "airport": "JFK", "arrivals": 1080},
  {"year": 2022, "month": 1, "airport": "LAX", "arrivals": 980},
  {"year": 2022, "month": 1, "airport": "ORD", "arrivals": 940},
  {"year": 2022, "month": 1, "airport": "DFW", "arrivals": 1000},
  {"year": 2022, "month": 1, "airport": "DEN", "arrivals": 960},
  {"year": 2022, "month": 1, "airport": "SFO", "arrivals": 970},
  {"year": 2022, "month": 1, "airport": "SEA", "arrivals": 950},
  {"year": 2022, "month": 1, "airport": "MIA", "arrivals": 1000},
  {"year": 2022, "month": 1, "airport": "BOS", "arrivals": 940},

  {"year": 2023, "month": 2, "airport": "ATL", "arrivals": 1250},
  {"year": 2023, "month": 2, "airport": "JFK", "arrivals": 1150},
  {"year": 2023, "month": 2, "airport": "LAX", "arrivals": 1050},
  {"year": 2023, "month": 2, "airport": "ORD", "arrivals": 970},
  {"year": 2023, "month": 2, "airport": "DFW", "arrivals": 1080},
  {"year": 2023, "month": 2, "airport": "DEN", "arrivals": 1020},
  {"year": 2023, "month": 2, "airport": "SFO", "arrivals": 1010},
  {"year": 2023, "month": 2, "airport": "SEA", "arrivals": 990},
  {"year": 2023, "month": 2, "airport": "MIA", "arrivals": 1030},
  {"year": 2023, "month": 2, "airport": "BOS", "arrivals": 980},

  {"year": 2022, "month": 2, "airport": "ATL", "arrivals": 1200},
  {"year": 2022, "month": 2, "airport": "JFK", "arrivals": 1100},
  {"year": 2022, "month": 2, "airport": "LAX", "arrivals": 1020},
  {"year": 2022, "month": 2, "airport": "ORD", "arrivals": 950},
  {"year": 2022, "month": 2, "airport": "DFW", "arrivals": 1050},
  {"year": 2022, "month": 2, "airport": "DEN", "arrivals": 1000},
  {"year": 2022, "month": 2, "airport": "SFO", "arrivals": 995},
  {"year": 2022, "month": 2, "airport": "SEA", "arrivals": 970},
  {"year": 2022, "month": 2, "airport": "MIA", "arrivals": 1010},
  {"year": 2022, "month": 2, "airport": "BOS", "arrivals": 960}

]);
