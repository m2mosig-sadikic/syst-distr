import mongomock
from app.dao.mongo.day_of_week_dao import DayOfWeekDAO
from app.core.const import DAY_OF_WEEK_COLLECTION
import pytest

@pytest.mark.asyncio
async def test_find_all_returns_correct_data():
    mock_client=mongomock.MongoClient()
    mock_db = mock_client["test_db"]
    mock_db[DAY_OF_WEEK_COLLECTION].insert_many([{"day":1, "count": 1000},
                                                {"day":2, "count": 1000},
                                                {"day":3, "count": 1000},
                                                {"day":4, "count": 2000},
                                                {"day":5, "count": 1000},
                                                {"day":6, "count": 2000},
                                                {"day":7, "count": 1000}])

    day_of_week_dao=DayOfWeekDAO(mock_db)
    data=await day_of_week_dao.find_all()

    assert len(data)==7

    assert data[0]["day"]==1
    assert data[1]["day"]==2
    assert data[2]["day"]==3
    assert data[3]["day"]==4
    assert data[4]["day"]==5
    assert data[5]["day"]==6
    assert data[6]["day"]==7

    assert data[0]["count"]==1000
    assert data[1]["count"]==1000
    assert data[2]["count"]==1000
    assert data[3]["count"]==2000
    assert data[4]["count"]==1000
    assert data[5]["count"]==2000
    assert data[6]["count"]==1000


