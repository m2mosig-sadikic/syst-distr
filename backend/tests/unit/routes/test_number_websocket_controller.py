import pytest
from unittest.mock import AsyncMock, Mock
from fastapi import WebSocket
from app.core.tasks_manager import TaskManager
from app.routes.websocket_controller import NumberWebsocketController


@pytest.fixture
def mock_ws():
    ws = AsyncMock(spec=WebSocket)
    ws.send_json = AsyncMock()
    ws.receive_json = AsyncMock()
    ws.accept = AsyncMock()
    return ws


@pytest.fixture
def param_manager_mock():
    pm = Mock()
    pm.validate_params = Mock(return_value=True)
    return pm


@pytest.fixture
def task_manager_mock(param_manager_mock):
    tm = AsyncMock(spec=TaskManager)
    tm.param_manager = param_manager_mock
    tm.start_broadcasting = AsyncMock(return_value=AsyncMock())
    tm.data_function = AsyncMock(return_value={"data": 123})
    return tm


@pytest.fixture
def controller(task_manager_mock):
    return NumberWebsocketController(taskmanger_fonctionality_dict={
        "test_command": task_manager_mock
    })


@pytest.mark.asyncio
async def test_valid_command(controller, mock_ws, task_manager_mock):
    mock_ws.receive_json.return_value = {"command": "test_command", "params": {"month": 1}}

    # Only run one iteration of the loop
    mock_ws.receive_text = AsyncMock(side_effect=Exception("Stop"))

    await controller.number_websocket_manager(mock_ws)

    mock_ws.accept.assert_awaited_once()
    task_manager_mock.data_function.assert_awaited_once_with(month=1)
    task_manager_mock.start_broadcasting.assert_awaited_once()


@pytest.mark.asyncio
async def test_invalid_command(controller, mock_ws):
    mock_ws.receive_json.return_value = {"command": "invalid"}

    await controller.number_websocket_manager(mock_ws)

    mock_ws.send_json.assert_awaited_with({"error": "wrong command"})


@pytest.mark.asyncio
async def test_invalid_params(controller, mock_ws, task_manager_mock):
    # Make validate_params return False
    task_manager_mock.param_manager.validate_params.return_value = False
    mock_ws.receive_json.return_value = {"command": "test_command", "params": {"month": "wrong"}}

    await controller.number_websocket_manager(mock_ws)

    mock_ws.send_json.assert_awaited_with({"error": "wrong params"})


@pytest.mark.asyncio
async def test_disconnect_cleanup(controller, mock_ws, task_manager_mock):
    mock_ws.receive_json.return_value = {"command": "test_command", "params": {"month": 1}}

    ws_manager_mock = AsyncMock()
    ws_manager_mock.connections=[mock_ws]
    task_manager_mock.start_broadcasting.return_value = ws_manager_mock

    mock_ws.receive_text = AsyncMock(side_effect=Exception("Stop"))

    await controller.number_websocket_manager(mock_ws)

    ws_manager_mock.disconnect.assert_awaited_with(mock_ws)
