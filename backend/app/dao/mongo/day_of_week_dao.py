from app.dao.interfaces.day_of_week_dao_interface import DayOfWeekInterfaceDAO
from app.core.const import DAY_OF_WEEK_COLLECTION

class DayOfWeekDAO(DayOfWeekInterfaceDAO):
    def __init__(self,db):
        self.db=db
    async def find_all(self) -> dict:
        return list(self.db[DAY_OF_WEEK_COLLECTION].find({},{"_id":0})) # on enlève le _id générique de mongodb
        