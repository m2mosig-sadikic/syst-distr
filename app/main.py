from app.dao.mango.stats_global_dao import StatsGlobalDAO
from app.services.number_visual_service import NumberVisualService
from app.routes.websocket_controller import NumberWebsocketController
from app.core.tasks_manager import TaskManager
from app.core.database import db
from fastapi import FastAPI

app = FastAPI()


def main():
    global app
    stats_global_dao=StatsGlobalDAO(db)
    number_visual_service=NumberVisualService(stats_global_dao)
    number_websocket_manager=TaskManager(number_visual_service.get_stats_global)
    number_websocket_controller=NumberWebsocketController(number_websocket_manager)

    app.include_router(number_websocket_controller.api_router,prefix="/ws")


main()

