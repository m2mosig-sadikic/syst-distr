from app.core.database import db

from app.dao.mongo.stats_global_dao import StatsGlobalDAO
from app.dao.mongo.metrics_cancellations_dao import MetricsCancellationsDAO
from app.dao.mongo.day_of_week_dao import DayOfWeekDAO
from app.dao.mongo.carriers_dao import CarriersDAO
from app.dao.mongo.airport_dao import AirportsDAO

from app.services.number_visual_service import NumberVisualService

from app.routes.websocket_controller import NumberWebsocketController

from app.core.tasks_manager import TaskManager
from app.core.params_manager import ParamManager

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

# sre
from prometheus_fastapi_instrumentator import Instrumentator
from prometheus_client import Histogram, Counter

from app.core.metrics import PIPELINE_LATENCY, WS_MESSAGES_TOTAL, WS_ERRORS_TOTAL



app = FastAPI()

Instrumentator().instrument(app).expose(app)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

stats_global_dao=StatsGlobalDAO(db)
metric_cancellations_dao=MetricsCancellationsDAO(db)
day_of_week_dao=DayOfWeekDAO(db)
carriers_dao=CarriersDAO(db)
airport_dao=AirportsDAO(db)

number_visual_service=NumberVisualService(stats_global_dao,metric_cancellations_dao,day_of_week_dao,carriers_dao,airport_dao)

stats_global_param_manager=ParamManager({})
metrics_cancellation_param_manager=ParamManager({})
day_of_week_param_manager=ParamManager({})
carriers_param_manager=ParamManager({"order_by":str,"sort_order":str})
airport_param_manager=ParamManager({"month":int,"sort_order":str})
airport_by_name_param_manager=ParamManager({"airport":str})


stats_global_websocket_manager=TaskManager(number_visual_service.get_stats_global, stats_global_param_manager)
metrics_cancellation_websocket_manager=TaskManager(number_visual_service.get_metrics_cancellation, metrics_cancellation_param_manager)
day_of_week_websocket_manager=TaskManager(number_visual_service.get_day_of_week, day_of_week_param_manager)
carriers_websocket_manager=TaskManager(number_visual_service.get_carriers, carriers_param_manager)
airport_websocket_manager=TaskManager(number_visual_service.get_airport,airport_param_manager)
airport_by_name_websocket_manager=TaskManager(number_visual_service.get_airport_by_name,airport_by_name_param_manager)

taskmanger_fonctionality_dict={
    "global_stats":stats_global_websocket_manager,
    "metric_cancellations":metrics_cancellation_websocket_manager,
    "day_of_week":day_of_week_websocket_manager,
    "carriers":carriers_websocket_manager,
    "airport":airport_websocket_manager,
    "airport_by_name":airport_by_name_websocket_manager,
    "latency_metric":PIPELINE_LATENCY,
    "counter_metric":WS_MESSAGES_TOTAL,
    "error_metric":WS_ERRORS_TOTAL
}

number_websocket_controller = NumberWebsocketController(taskmanger_fonctionality_dict)

app.include_router(number_websocket_controller.api_router,prefix="/ws")

#app.mount("/", StaticFiles(directory="build", html=True), name="frontend")


