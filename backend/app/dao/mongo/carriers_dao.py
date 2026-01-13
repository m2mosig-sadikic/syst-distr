from app.dao.interfaces.carriers_interface import CarriersInterfaceDAO
from app.core.const import CARRIERS_COLLECTION

class CarriersDAO(CarriersInterfaceDAO):
    def __init__(self,db):
        self.db=db
    async def get_top_bottom_by_cancelled_ratio(self,sort_order, n: int = 10) -> list: 
        # sort_order= -1 pour le top10
        pipeline = [
            {"$addFields": {"cancelled_pct": {"$divide": ["$cancelled", "$total"]}}},
            {"$sort": {"cancelled_pct": sort_order}},
            {"$limit": n},
            {"$project": {
                "_id": 0,
                "carrier": 1,
                "total": 1,
                "cancelled": 1,
                "cancelled_pct": 1,
                "delayed":1
            }}
        ]
        return list(self.db[CARRIERS_COLLECTION].aggregate(pipeline))
    
    async def get_top_bottom_by_delayed_ratio(self,sort_order, n: int = 10) -> list: 
        # sort_order= -1 pour le top10
        pipeline = [
            {"$addFields": {"delayed_pct": {"$divide": ["$delayed", "$total"]}}},
            {"$sort": {"delayed_pct": sort_order}},
            {"$limit": n},
            {"$project": {
                "_id": 0,
                "carrier": 1,
                "total": 1,
                "cancelled": 1,
                "delayed_pct": 1,
                "delayed":1
            }}
        ]
        return list(self.db[CARRIERS_COLLECTION].aggregate(pipeline))
        