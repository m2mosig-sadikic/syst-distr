from app.core.tasks_manager import TaskManager
from fastapi import APIRouter, WebSocketDisconnect, WebSocket
from app.core.logger import logger


async def manage_connection(ws, task_manager: TaskManager, params: dict):
    try:
        first_data = await task_manager.data_function(**params)
        await ws.send_json(first_data)
        logger.info("NumberWebsocketController : Sent initial data to the user")
    except Exception as e:
        logger.exception("NumberWebsocketController : Failed to fetch first data")
        await ws.send_json({"error": "failed to fetch data"})
        return None

    ws_manager = await task_manager.start_broadcasting(params, ws)
    logger.info("NumberWebsocketController : Started data broadcasting")
    return ws_manager


class NumberWebsocketController:
    def __init__(self, taskmanger_fonctionality_dict: dict[str, TaskManager]):
        self.taskmanger_fonctionality_dict = taskmanger_fonctionality_dict
        logger.info("NumberWebsocketController.__init__ : Configuring routes")

        self.api_router = APIRouter()
        self.api_router.add_api_websocket_route(
            "/number", self.number_websocket_manager
        )

    async def number_websocket_manager(self, ws: WebSocket):
        logger.info("NumberWebsocketController : New WebSocket connection")
        ws_manager = None

        await ws.accept()
        logger.info("NumberWebsocketController : WebSocket accepted")

        try:
            received_data = await ws.receive_json()

            if (
                "command" not in received_data
                or received_data["command"] not in self.taskmanger_fonctionality_dict
            ):
                logger.warning("NumberWebsocketController : Wrong command")
                await ws.send_json({"error": "wrong command"})
                return

            command = received_data["command"]
            task_manager = self.taskmanger_fonctionality_dict[command]

            params = received_data.get("params", {})
            if not task_manager.param_manager.validate_params(params):
                logger.warning("NumberWebsocketController : Wrong Params")
                await ws.send_json({"error": "wrong params"})
                return

            logger.info("NumberWebsocketController : Received command %s", command)

            ws_manager = await manage_connection(ws, task_manager, params)

            if ws_manager is None:
                return

            while True:
                await ws.receive_text()

        except WebSocketDisconnect:
            logger.warning("NumberWebsocketController : WebSocket disconnected")

        except Exception:
            logger.warning("NumberWebsocketController : Unkown")


        finally:
            if ws_manager and ws in ws_manager.connections:
                await ws_manager.disconnect(ws)
                logger.info("NumberWebsocketController : WebSocket removed from manager")
