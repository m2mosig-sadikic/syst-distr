from fastapi import WebSocket
from app.core.websocket_manager import WebsocketManager
from asyncio import create_task,sleep
from app.core.const import BRODCASTING_INTERVAL
from app.core.logger import logger

class TaskManager:
    def __init__(self,data_function):
        self.is_running=False
        self.websocket_manager=WebsocketManager()
        self.data_function=data_function
    
    async def start_broadcasting(self):
        logger.info("TaskManager.start_broadcasting : Started data Brodcasting")
        if self.is_running:
            logger.info("TaskManager.start_broadcasting : The task is already running")
            return
        async def loop():
            try:
                self.is_running=True
                logger.info("TaskManager.start_broadcasting : Task started successfully")
                while self.websocket_manager.connections:
                    await self.websocket_manager.broadcast(await self.data_function())
                    await sleep(BRODCASTING_INTERVAL)
            finally:
                logger.info("TaskManager.start_broadcasting.loop : Ending the task - no active connections")
                self.is_running=False

        logger.info("TaskManager.start_broadcasting : Starting the task")
        create_task(loop())





        

