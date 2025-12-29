import pytest
from app.core.params_manager import ParamManager


@pytest.fixture
def allowed_params():
    return {
        "month": int,
        "carrier": str,
    }


@pytest.fixture
def param_manager(allowed_params):
    return ParamManager(allowed_params)


def test_validate_params_success(param_manager):
    assert param_manager.validate_params({"month": 1, "carrier": "AA"}) is True


def test_validate_params_wrong_key(param_manager):
    assert param_manager.validate_params({"foo": 1}) is False


def test_validate_params_wrong_type(param_manager):
    assert param_manager.validate_params({"month": "1"}) is False


def test_param_hash_order_independent(param_manager):
    params1 = {"month": 1, "carrier": "AA"}
    params2 = {"carrier": "AA", "month": 1}

    hash1, manager1 = param_manager.get_hash_and_websocket_manager(params1)
    hash2, manager2 = param_manager.get_hash_and_websocket_manager(params2)

    assert hash1 is not None
    assert hash2 is None
    assert manager1 is manager2


def test_param_hash_different_params(param_manager):
    hash1, manager1 = param_manager.get_hash_and_websocket_manager({"month": 1})
    hash2, manager2 = param_manager.get_hash_and_websocket_manager({"month": 2})

    assert hash1 != hash2
    assert manager1 is not manager2


def test_delete_websocket_safe(param_manager):
    param_hash, _ = param_manager.get_hash_and_websocket_manager({"month": 1})

    param_manager.delete_websocket(param_hash)
    param_manager.delete_websocket(param_hash)

    assert param_hash not in param_manager.websocket_dict
