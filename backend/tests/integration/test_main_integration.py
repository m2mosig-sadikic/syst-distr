import pytest
import mongomock
from fastapi.testclient import TestClient

from fastapi import FastAPI
from app.dao.mongo.stats_global_dao import StatsGlobalDAO
from app.dao.mongo.metrics_cancellations_dao import MetricsCancellationsDAO
from app.dao.mongo.day_of_week_dao import DayOfWeekDAO
from app.dao.mongo.carriers_dao import CarriersDAO
from app.dao.mongo.airport_dao import AirportsDAO
from app.services.number_visual_service import NumberVisualService
from app.core.params_manager import ParamManager
from app.core.tasks_manager import TaskManager
from app.routes.websocket_controller import NumberWebsocketController


@pytest.fixture(scope="session")
def fake_db():
    client = mongomock.MongoClient()
    db = client.flights

    db.stats_global.insert_one({"total_flights": 3000, "cancelled": 2000, "delayed": 1000})

    db.cancellations.insert_many([
        {"cause": "A", "count": 2000},
        {"cause": "B", "count": 1000},
        {"cause": "C", "count": 900}
    ])

    db.day_of_week.insert_many([{"day": i, "count": 1000} for i in range(1, 8)])

    db.carriers.insert_many([
        {"carrier": "WN", "total": 1200, "cancelled": 40, "delayed": 280},
        {"carrier": "AA", "total": 1500, "cancelled": 50, "delayed": 300}
    ])

    db.airports_monthly.insert_many([
        {"year": 2023, "month": 1, "airport": "ATL", "arrivals": 1200},
        {"year": 2023, "month": 1, "airport": "JFK", "arrivals": 1100}
    ])

    return db


@pytest.fixture(scope="session")
def test_client(fake_db):
    app = FastAPI()

    stats_global_dao = StatsGlobalDAO(fake_db)
    metrics_dao = MetricsCancellationsDAO(fake_db)
    day_of_week_dao = DayOfWeekDAO(fake_db)
    carriers_dao = CarriersDAO(fake_db)
    airport_dao = AirportsDAO(fake_db)

    service = NumberVisualService(
        stats_global_dao, metrics_dao, day_of_week_dao, carriers_dao, airport_dao
    )

    stats_global_pm = ParamManager({})
    metrics_pm = ParamManager({})
    day_of_week_pm = ParamManager({})
    carriers_pm = ParamManager({"order_by": str, "sort_order": str})
    airport_pm = ParamManager({"month": int, "sort_order": str})

    task_dict = {
        "global_stats": TaskManager(service.get_stats_global, stats_global_pm),
        "metric_cancellations": TaskManager(service.get_metrics_cancellation, metrics_pm),
        "day_of_week": TaskManager(service.get_day_of_week, day_of_week_pm),
        "carriers": TaskManager(service.get_carriers, carriers_pm),
        "airport": TaskManager(service.get_airport, airport_pm),
    }

    controller = NumberWebsocketController(task_dict)
    app.include_router(controller.api_router, prefix="/ws")

    yield TestClient(app)


def test_stats_global_ws(test_client):
    with test_client.websocket_connect("/ws/number") as ws:
        ws.send_json({"command": "global_stats"})
        data = ws.receive_json()
        assert data["total_flights"] == 3000
        assert data["cancelled"] == 2000
        assert data["delayed"] == 1000


def test_metric_cancellations_ws(test_client):
    with test_client.websocket_connect("/ws/number") as ws:
        ws.send_json({"command": "metric_cancellations"})
        data = ws.receive_json()
        assert len(data) == 3
        assert data[0]["cause"] == "A"
        assert data[0]["count"] == 2000


def test_day_of_week_ws(test_client):
    with test_client.websocket_connect("/ws/number") as ws:
        ws.send_json({"command": "day_of_week"})
        data = ws.receive_json()
        assert len(data) == 7
        assert data[0]["day"] == 1
        assert data[0]["count"] == 1000


def test_carriers_ws(test_client):
    with test_client.websocket_connect("/ws/number") as ws:
        ws.send_json({"command": "carriers", "params":{"order_by": "cancelled", "sort_order": "desc"}})
        data = ws.receive_json()
        assert len(data) == 2
        assert data[0]["carrier"] == "WN"


def test_airport_ws(test_client):
    with test_client.websocket_connect("/ws/number") as ws:
        ws.send_json({"command": "airport", "params":{"month": 1, "sort_order": "desc"}})
        data = ws.receive_json()
        assert len(data) == 2
        assert data[0]["airport"] == "ATL"

def test_invalid_command_ws(test_client):
    """Test sending a command that does not exist"""
    with test_client.websocket_connect("/ws/number") as ws:
        ws.send_json({"command": "non_existing_command"})
        data = ws.receive_json()
        assert "error" in data
        assert data["error"]=="wrong command"


def test_invalid_params_ws(test_client):
    """Test sending a valid command but with wrong parameters"""
    with test_client.websocket_connect("/ws/number") as ws:
        ws.send_json({"command": "airport", "params": {"month": "invalid", "sort_order": 123}})
        data = ws.receive_json()
        assert "error" in data
        assert data["error"]=="wrong params"


def test_missing_params_ws(test_client):
    """Test sending a valid command but missing required parameters"""
    with test_client.websocket_connect("/ws/number") as ws:
        ws.send_json({"command": "airport", "params": {"month": 1}}) 
        data = ws.receive_json()
        assert "error" in data
        assert data["error"]=="wrong params"
