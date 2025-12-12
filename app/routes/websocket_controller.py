from app.core.tasks_manager import TaskManager
from fastapi import APIRouter, WebSocketDisconnect,WebSocket
from app.core.logger import logger

async def manage_connection(ws,command,task_manager,params):
    first_data=await task_manager.data_function(**params)
    await ws.send_json(first_data)
    logger.info("NumberWebsocketController.number_websocket_manager : Sent the first time data to the user")
    ws_manager=await task_manager.start_broadcasting(params,ws)
    logger.info("NumberWebsocketController.number_websocket_manager : Started the data Brodcast")
    return ws_manager

class NumberWebsocketController():
    def __init__(self,taskmanger_fonctionality_dict:dict[str,TaskManager]):
        self.taskmanger_fonctionality_dict=taskmanger_fonctionality_dict
        logger.info("NumberWebsocketController.__init__ : Starting the api_route configuration")
        self.api_router=APIRouter()
        self.api_router.add_api_websocket_route("/number",self.number_websocket_manager)
        logger.info("NumberWebsocketController.__init__ : Ending the api_route configuration")

    async def number_websocket_manager(self,ws: WebSocket):
        logger.info("NumberWebsocketController.number_websocket_manager : New WebSocket connection")
        ws_manager=None
        await ws.accept()
        logger.info("NumberWebsocketController.number_websocket_manager : The new WebSocket connection was accepted")

        try:
            while True:
                received_data= await ws.receive_json()

                if not ("command" in received_data 
                    and received_data["command"] in self.taskmanger_fonctionality_dict):
                    logger.warning("NumberWebsocketController.number_websocket_manager : User provided a wrong command")
                    await ws.send_json({"error":"wrong command"})
                    return
                
                command=received_data["command"]
                task_manager=self.taskmanger_fonctionality_dict[command]
                params={}

                if "params" in received_data:
                    if not task_manager.param_manager.validate_params(received_data["params"]):
                        await ws.send_json({"error":"wrong params"})
                        return
                    params=received_data["params"]

                
                logger.info("NumberWebsocketController.number_websocket_manager : Received %s command",command)
                ws_manager=await manage_connection(ws,command,self.taskmanger_fonctionality_dict[command],params)

                    
                    
        except WebSocketDisconnect:
            logger.warning("NumberWebsocketController.number_websocket_manager : Socket got disconnected")

        finally:
            if(ws_manager):
                await ws_manager.disconnect(ws)
                logger.warning("NumberWebsocketController.number_websocket_manager : Removed the WebSocket from the WebSoketManager")



            



