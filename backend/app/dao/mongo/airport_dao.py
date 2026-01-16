from app.dao.interfaces.airports_interface import AirportsInterfaceDAO
from app.core.const import AIRPORTS_COLLECTION

class AirportsDAO(AirportsInterfaceDAO):
    def __init__(self,db):
        self.db=db
    async def get_top_bottom_by_arrivals_average(self,sort_order,month, n: int = 10) -> list: 
        # sort_order= -1 pour le top10
        pipeline = [
            {"$match": {"month": month}}, 
            {"$group": {
                "_id": "$airport",
                "avg_arrivals": {"$avg": "$arrivals"}  
            }},
            {"$sort": {"avg_arrivals": sort_order}},
            {"$limit": n},
            {"$project": {
                "_id": 0,
                "airport": "$_id",
                "avg_arrivals": 1,
                "month": 1
            }}
        ]
        
        return list(self.db[AIRPORTS_COLLECTION].aggregate(pipeline))
    
    async def get_average_month_arrival_by_airport(self,airport:str)-> list:
        pipeline=[
            {
                "$match": {
                "airport": airport
                }
            },
            {
                "$group": {
                "_id": "$month",
                "avg_arrivals": { "$avg": "$arrivals" }
                }
            },
            {   "$project": {
                "_id": 0,
                "avg_arrivals": 1,
                "month": "$_id"
            }
            },  
            {"$sort": {
                "month": 1
            }
            }
            ]
        return list(self.db[AIRPORTS_COLLECTION].aggregate(pipeline))

