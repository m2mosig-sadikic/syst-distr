from app.dao.interfaces.metrics_cancellations_dao_interface import MetricsCancellationsInterfaceDAO
from app.core.const import CANCELLATION_MERTICS_COLLECTION
from app.core.logger import logger

class MetricsCancellationsDAO(MetricsCancellationsInterfaceDAO):
    def __init__(self,db):
        self.db=db
    async def find_all(self) -> dict:
        result=list(self.db[CANCELLATION_MERTICS_COLLECTION].find({},{"_id":0}))
        logger.info("MetricsCancellationsDAO.find_all : Found %i records",len(result))
        return result # on enlève le _id générique de mongodb
        