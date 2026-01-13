import mongomock
from app.dao.mongo.stats_global_dao import StatsGlobalDAO
from app.core.const import STATS_GLOBAL_COLLECTION
import pytest

@pytest.mark.asyncio
async def test_find_all_returns_correct_data():
    mock_client=mongomock.MongoClient()
    mock_db = mock_client["test_db"]
    mock_db[STATS_GLOBAL_COLLECTION].insert_one({"total_flights": 3000, "cancelled": 2000, "delayed": 1000})

    stats_global_dao=StatsGlobalDAO(mock_db)
    data=await stats_global_dao.find_all()

    assert len(data)==3
    assert data["total_flights"]==3000
    assert data["cancelled"]==2000
    assert data["delayed"]==1000


