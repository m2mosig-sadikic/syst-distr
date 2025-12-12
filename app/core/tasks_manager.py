from app.core.websocket_manager import WebsocketManager
from app.core.params_manager import ParamManager
from asyncio import create_task,sleep
from app.core.const import BRODCASTING_INTERVAL
from app.core.logger import logger

class TaskManager:
    def __init__(self,data_function,param_manager:ParamManager):
        self.param_manager=param_manager
        self.data_function=data_function
    
    async def start_broadcasting(self,params:dict,ws):
        logger.info("TaskManager.start_broadcasting : Started data Brodcasting")
        param_hash,websocket_manager=self.param_manager.get_hash_and_websocket_manager(params)
        await websocket_manager.connect(ws)
        logger.info("TaskManager.start_broadcasting : Added the connection to the websocket manager")
        if param_hash is None :
            logger.info("TaskManager.start_broadcasting : The task is already running")
            return
        logger.info("TaskManager.start_broadcasting : got this hash %i",param_hash)
        async def loop():
            try:
                logger.info("TaskManager.start_broadcasting : Task started successfully")
                while websocket_manager.connections:
                    await websocket_manager.broadcast(await self.data_function(**params))
                    await sleep(BRODCASTING_INTERVAL)
            finally:
                logger.info("TaskManager.start_broadcasting.loop : Ending the task - no active connections")
                self.param_manager.delete_websocket(param_hash)

        logger.info("TaskManager.start_broadcasting : Starting the task")
        create_task(loop())
        return websocket_manager





        

