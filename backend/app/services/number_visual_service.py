from app.dao.interfaces.stats_global_dao_interface import StatsGlobalInterfaceDAO
from app.dao.interfaces.metrics_cancellations_dao_interface import MetricsCancellationsInterfaceDAO
from app.dao.interfaces.day_of_week_dao_interface import DayOfWeekInterfaceDAO
from app.dao.interfaces.carriers_interface import CarriersInterfaceDAO
from app.dao.interfaces.airports_interface import AirportsInterfaceDAO


from app.core.logger import logger

class NumberVisualService:
    def __init__(self,stats_global_dao:StatsGlobalInterfaceDAO,metric_cancellation_dao:MetricsCancellationsInterfaceDAO,day_of_week_dao:DayOfWeekInterfaceDAO,CarriersDAO:CarriersInterfaceDAO,airport_dao:AirportsInterfaceDAO):
        self.stats_global_dao=stats_global_dao
        self.metric_cancellation_dao=metric_cancellation_dao
        self.day_of_week_dao=day_of_week_dao
        self.CarriersDAO=CarriersDAO
        self.airport_dao=airport_dao
        
    async def get_stats_global(self):
        stats_global=await self.stats_global_dao.find_all()
        return stats_global
    
    async def get_metrics_cancellation(self):
        mertrics_cancellation=await self.metric_cancellation_dao.find_all()
        return mertrics_cancellation
    
    async def get_day_of_week(self):
        day_of_week=await self.day_of_week_dao.find_all()
        return day_of_week

    async def get_carriers(self,order_by:str,sort_order:str):
        if not order_by in ["cancelled","delayed"] or not sort_order in ["asc","desc"]:
            return {"error":"wrong params"}
        
        int_sort_order=1 if (sort_order=="asc") else -1
        if order_by=="cancelled":
            return await self.CarriersDAO.get_top_bottom_by_cancelled_ratio(int_sort_order)
        elif order_by=="delayed":
            return await self.CarriersDAO.get_top_bottom_by_delayed_ratio(int_sort_order)

    async def get_airport(self,month:int,sort_order:str):
        if not sort_order in ["asc","desc"]:
            return {"error":"wrong params"}
        
        int_sort_order=1 if (sort_order=="asc") else -1
        return await self.airport_dao.get_top_bottom_by_arrivals_average(int_sort_order,month)
    
    async def get_airport_by_name(self,airport:str):
        return await self.airport_dao.get_average_month_arrival_by_airport(airport)

