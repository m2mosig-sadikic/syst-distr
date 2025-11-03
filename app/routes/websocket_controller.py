from app.core.tasks_manager import TaskManager
from fastapi import APIRouter, WebSocketDisconnect,WebSocket
from app.core.logger import logger


class NumberWebsocketController():
    def __init__(self,stat_global_task_manager:TaskManager):
        self.stat_global_task_manager=stat_global_task_manager
        logger.info("NumberWebsocketController.__init__ : Starting the api_route configuration")
        self.api_router=APIRouter()
        self.api_router.add_api_websocket_route("/number",self.number_websocket_manager)
        logger.info("NumberWebsocketController.__init__ : Ending the api_route configuration")

    async def number_websocket_manager(self,ws: WebSocket):
        logger.info("NumberWebsocketController.number_websocket_manager : New WebSocket connection")
        ws_manager=self.stat_global_task_manager.websocket_manager
        await ws.accept()
        logger.info("NumberWebsocketController.number_websocket_manager : The new WebSocket connection was accepted")
        try:
            while True:
                received_data= await ws.receive_json()
                match received_data["command"]:
                    case "global_stats":
                        logger.info("NumberWebsocketController.number_websocket_manager : Received global_stats command")
                        first_data=await self.stat_global_task_manager.data_function()
                        await ws.send_json(first_data)
                        logger.info("NumberWebsocketController.number_websocket_manager : Sent the first time data to the user")
                        await ws_manager.connect(ws)
                        logger.info("NumberWebsocketController.number_websocket_manager : Added the connection to the websocket manager")
                        logger.info("NumberWebsocketController.number_websocket_manager : Starting the data Brodcast")
                        await self.stat_global_task_manager.start_broadcasting()
                    case _:
                        logger.warning("NumberWebsocketController.number_websocket_manager : User provided a wrong command")
                        await ws.send_json({"error":"wrong command"})
                        return
        except WebSocketDisconnect:
            logger.warning("NumberWebsocketController.number_websocket_manager : Socket got disconnected")
        finally:
            await ws_manager.disconnect(ws)
            logger.warning("NumberWebsocketController.number_websocket_manager : Removed the WebSocket from the WebSoketManager")


            



