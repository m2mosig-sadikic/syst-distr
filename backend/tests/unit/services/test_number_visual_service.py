import pytest
from unittest.mock import AsyncMock

from app.services.number_visual_service import NumberVisualService
from app.dao.mongo.stats_global_dao import StatsGlobalDAO
from app.dao.mongo.metrics_cancellations_dao import MetricsCancellationsDAO
from app.dao.mongo.day_of_week_dao import DayOfWeekDAO
from app.dao.mongo.carriers_dao import CarriersDAO
from app.dao.mongo.airport_dao import AirportsDAO


@pytest.fixture
def service():
    stats_global_dao = AsyncMock(spec=StatsGlobalDAO)
    metrics_cancellations_dao = AsyncMock(spec=MetricsCancellationsDAO)
    day_of_week_dao = AsyncMock(spec=DayOfWeekDAO)
    carriers_dao = AsyncMock(spec=CarriersDAO)
    airport_dao = AsyncMock(spec=AirportsDAO)

    return (
        NumberVisualService(
            stats_global_dao=stats_global_dao,
            metric_cancellation_dao=metrics_cancellations_dao,
            day_of_week_dao=day_of_week_dao,
            CarriersDAO=carriers_dao,
            airport_dao=airport_dao,
        ),
        stats_global_dao,
        metrics_cancellations_dao,
        day_of_week_dao,
        carriers_dao,
        airport_dao,
    )


@pytest.mark.asyncio
async def test_get_stats_global(service):
    svc, stats_global_dao, *_ = service
    stats_global_dao.find_all.return_value = {
        "total_flights": 3000,
        "cancelled": 2000,
        "delayed": 1000,
    }

    result = await svc.get_stats_global()

    assert result == {
        "total_flights": 3000,
        "cancelled": 2000,
        "delayed": 1000,
    }
    stats_global_dao.find_all.assert_awaited_once()


@pytest.mark.asyncio
async def test_get_metrics_cancellation(service):
    svc, _, metrics_cancellations_dao, *_ = service
    metrics_cancellations_dao.find_all.return_value = []

    result = await svc.get_metrics_cancellation()

    assert result == []
    metrics_cancellations_dao.find_all.assert_awaited_once()


@pytest.mark.asyncio
async def test_get_day_of_week(service):
    svc, _, _, day_of_week_dao, *_ = service
    day_of_week_dao.find_all.return_value = [{"day": "Monday", "count": 10}]

    result = await svc.get_day_of_week()

    assert result == [{"day": "Monday", "count": 10}]
    day_of_week_dao.find_all.assert_awaited_once()


@pytest.mark.asyncio
async def test_get_carriers_cancelled_asc(service):
    svc, _, _, _, carriers_dao, _ = service
    carriers_dao.get_top_bottom_by_cancelled_ratio.return_value = ["A", "B"]

    result = await svc.get_carriers("cancelled", "asc")

    assert result == ["A", "B"]
    carriers_dao.get_top_bottom_by_cancelled_ratio.assert_awaited_once_with(1)


@pytest.mark.asyncio
async def test_get_carriers_delayed_desc(service):
    svc, _, _, _, carriers_dao, _ = service
    carriers_dao.get_top_bottom_by_delayed_ratio.return_value = ["C", "D"]

    result = await svc.get_carriers("delayed", "desc")

    assert result == ["C", "D"]
    carriers_dao.get_top_bottom_by_delayed_ratio.assert_awaited_once_with(-1)


@pytest.mark.asyncio
async def test_get_carriers_wrong_params(service):
    svc, *_ = service

    result = await svc.get_carriers("foo", "bar")

    assert result == {"error": "wrong params"}


@pytest.mark.asyncio
async def test_get_airport_asc(service):
    svc, _, _, _, _, airport_dao = service
    airport_dao.get_top_bottom_by_arrivals_average.return_value = ["JFK", "LAX"]

    result = await svc.get_airport(5, "asc")

    assert result == ["JFK", "LAX"]
    airport_dao.get_top_bottom_by_arrivals_average.assert_awaited_once_with(1, 5)


@pytest.mark.asyncio
async def test_get_airport_wrong_sort_order(service):
    svc, *_ = service

    result = await svc.get_airport(5, "wrong")

    assert result == {"error": "wrong params"}

@pytest.mark.asyncio
async def test_get_airport_by_name(service):
    svc, *_, airport_dao = service

    airport_dao.get_average_month_arrival_by_airport.return_value = [
        {"month": 1, "avg_arrivals": 1175},
        {"month": 2, "avg_arrivals": 1225},
    ]

    result = await svc.get_airport_by_name("ATL")

    assert result == [
        {"month": 1, "avg_arrivals": 1175},
        {"month": 2, "avg_arrivals": 1225},
    ]
    
    airport_dao.get_average_month_arrival_by_airport.assert_awaited_once_with("ATL")
