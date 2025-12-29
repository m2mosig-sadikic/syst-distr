import pytest
from unittest.mock import AsyncMock
from asyncio import sleep

from app.core.tasks_manager import TaskManager
from app.core.params_manager import ParamManager
from app.core.const import BRODCASTING_INTERVAL

@pytest.fixture
def param_manager():
    return ParamManager({"month": int})


@pytest.fixture
def websocket():
    ws = AsyncMock()
    ws.send_json = AsyncMock()
    return ws


@pytest.mark.asyncio
async def test_single_task_for_same_params(param_manager, websocket):
    async def data_function(**kwargs):
        return {"data": 1}

    task_manager = TaskManager(data_function, param_manager)

    manager1 = await task_manager.start_broadcasting({"month": 1}, websocket)
    manager2 = await task_manager.start_broadcasting({"month": 1}, websocket)

    assert manager1 is not None
    assert manager2 is None
    assert websocket in manager1.connections


@pytest.mark.asyncio
async def test_different_tasks_for_different_params(param_manager, websocket):
    async def data_function(**kwargs):
        return {"data": kwargs["month"]}

    task_manager = TaskManager(data_function, param_manager)

    ws2 = AsyncMock()
    ws2.send_json = AsyncMock()

    manager1 = await task_manager.start_broadcasting({"month": 1}, websocket)
    manager2 = await task_manager.start_broadcasting({"month": 2}, ws2)

    assert manager1 is not manager2
    assert websocket in manager1.connections
    assert ws2 in manager2.connections


@pytest.mark.asyncio
async def test_task_stops_and_cleans_up(param_manager, websocket):
    calls = {"count": 0}

    async def data_function(**kwargs):
        calls["count"] += 1
        return {"data": 1}

    task_manager = TaskManager(data_function, param_manager)

    manager = await task_manager.start_broadcasting({"month": 1}, websocket)

    await manager.disconnect(websocket)
    await sleep(BRODCASTING_INTERVAL+1)

    print(param_manager.websocket_dict)
    assert not manager.connections
    assert not param_manager.websocket_dict
