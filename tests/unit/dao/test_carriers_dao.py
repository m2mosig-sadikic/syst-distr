import mongomock
from app.dao.mongo.carriers_dao import CarriersDAO
from app.core.const import CARRIERS_COLLECTION
import pytest

@pytest.mark.asyncio
async def test_find_all_returns_correct_data():
    mock_client=mongomock.MongoClient()
    mock_db = mock_client["test_db"]
    mock_db[CARRIERS_COLLECTION].insert_many([{"carrier": "WN", "total": 1200, "cancelled": 40, "delayed": 280},
                                            {"carrier": "AA", "total": 1500, "cancelled": 50, "delayed": 300},
                                            {"carrier": "DL", "total": 1300, "cancelled": 60, "delayed": 250},
                                            {"carrier": "UA", "total": 1100, "cancelled": 30, "delayed": 200},
                                            {"carrier": "SW", "total": 1400, "cancelled": 45, "delayed": 270},
                                            {"carrier": "JB", "total": 1250, "cancelled": 35, "delayed": 220},
                                            {"carrier": "FR", "total": 1600, "cancelled": 70, "delayed": 400},
                                            {"carrier": "LH", "total": 1000, "cancelled": 20, "delayed": 150},
                                            {"carrier": "AF", "total": 900,  "cancelled": 25, "delayed": 120},
                                            {"carrier": "BA", "total": 1150, "cancelled": 30, "delayed": 180},
                                            {"carrier": "EK", "total": 1350, "cancelled": 40, "delayed": 260},
                                            {"carrier": "QR", "total": 1450, "cancelled": 55, "delayed": 310}
                                        ])

    carriers_dao=CarriersDAO(mock_db)
    cancelled_top_data=await carriers_dao.get_top_bottom_by_cancelled_ratio(-1)

    assert len(cancelled_top_data)==10

    assert cancelled_top_data[0]["carrier"]=="DL"
    assert cancelled_top_data[1]["carrier"]=="FR"



    cancelled_bottom_data=await carriers_dao.get_top_bottom_by_cancelled_ratio(1)

    assert len(cancelled_bottom_data)==10

    assert cancelled_bottom_data[0]["carrier"]=="LH"
    assert cancelled_bottom_data[1]["carrier"]=="BA"


    delayed_top_data=await carriers_dao.get_top_bottom_by_delayed_ratio(-1)

    assert len(delayed_top_data)==10

    assert delayed_top_data[0]["carrier"]=="FR"
    assert delayed_top_data[1]["carrier"]=="WN"



    delayed_bottom_data=await carriers_dao.get_top_bottom_by_delayed_ratio(1)

    assert len(delayed_bottom_data)==10

    assert delayed_bottom_data[0]["carrier"]=="AF"
    assert delayed_bottom_data[1]["carrier"]=="LH"

