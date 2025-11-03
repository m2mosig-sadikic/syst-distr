db = db.getSiblingDB("flights");  // create/use database "mydb"

db.stats_global.insertOne({"total_flights": 3000, "cancelled": 2000, "delayed": 1000});
