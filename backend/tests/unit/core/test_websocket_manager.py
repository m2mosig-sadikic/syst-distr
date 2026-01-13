import pytest
from unittest.mock import AsyncMock
from app.core.websocket_manager import WebsocketManager


@pytest.fixture
def websocket():
    ws = AsyncMock()
    ws.send_json = AsyncMock()
    return ws


@pytest.mark.asyncio
async def test_connect_idempotent(websocket):
    manager = WebsocketManager()

    await manager.connect(websocket)
    await manager.connect(websocket)

    assert manager.connections.count(websocket) == 1


@pytest.mark.asyncio
async def test_disconnect(websocket):
    manager = WebsocketManager()
    await manager.connect(websocket)
    await manager.disconnect(websocket)

    assert websocket not in manager.connections


@pytest.mark.asyncio
async def test_broadcast_success(websocket):
    manager = WebsocketManager()
    await manager.connect(websocket)

    message = {"x": 1}
    await manager.broadcast(message)

    websocket.send_json.assert_awaited_once_with(message)


@pytest.mark.asyncio
async def test_broadcast_removes_dead_connection():
    ws_ok = AsyncMock()
    ws_ok.send_json = AsyncMock()

    ws_dead = AsyncMock()
    ws_dead.send_json = AsyncMock(side_effect=Exception("dead"))

    manager = WebsocketManager()
    await manager.connect(ws_ok)
    await manager.connect(ws_dead)

    await manager.broadcast({"x": 1})

    assert ws_ok in manager.connections
    assert ws_dead not in manager.connections
