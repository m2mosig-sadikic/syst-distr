from app.dao.interfaces.stats_global_dao_interface import StatsGlobalInterfaceDAO
from app.core.const import STATS_GLOBAL_COLLECTION

class StatsGlobalDAO(StatsGlobalInterfaceDAO):
    def __init__(self,db):
        self.db=db
    async def find_all(self) -> dict:
        return self.db[STATS_GLOBAL_COLLECTION].find_one({},{"_id":0}) # on enlève le _id générique de mangodb
        return {"hello":"this is a test"}