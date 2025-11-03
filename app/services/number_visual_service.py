from app.dao.interfaces.stats_global_dao_interface import StatsGlobalInterfaceDAO
from app.core.logger import logger

class NumberVisualService:
    def __init__(self,stats_global_dao:StatsGlobalInterfaceDAO):
        self.stats_global_dao=stats_global_dao

    async def get_stats_global(self):
        stats_global=await self.stats_global_dao.find_all()
        return stats_global