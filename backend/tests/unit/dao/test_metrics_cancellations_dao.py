import mongomock
from app.dao.mongo.metrics_cancellations_dao import MetricsCancellationsDAO
from app.core.const import CANCELLATION_MERTICS_COLLECTION
import pytest

@pytest.mark.asyncio
async def test_find_all_returns_correct_data():
    mock_client=mongomock.MongoClient()
    mock_db = mock_client["test_db"]
    mock_db[CANCELLATION_MERTICS_COLLECTION].insert_many([{"cause": "A", "count": 2000 },
                                                          {"cause": "B", "count": 1000 },
                                                          {"cause": "C", "count": 900 }])

    cancellation_metrics_dao=MetricsCancellationsDAO(mock_db)
    data=await cancellation_metrics_dao.find_all()
    print(data)

    assert len(data)==3
    assert len(data[0])==2
    assert len(data[1])==2
    assert len(data[2])==2
    assert data[0]["cause"]=="A"
    assert data[1]["cause"]=="B"
    assert data[2]["cause"]=="C"

    assert data[0]["count"]==2000
    assert data[1]["count"]==1000
    assert data[2]["count"]==900


