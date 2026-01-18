import mongomock
from app.dao.mongo.airport_dao import AirportsDAO
from app.core.const import AIRPORTS_COLLECTION
import pytest

@pytest.mark.asyncio
async def test_find_all_returns_correct_data():
    mock_client=mongomock.MongoClient()
    mock_db = mock_client["test_db"]
    mock_db[AIRPORTS_COLLECTION].insert_many([
                        {"year": 2023, "month": 1, "airport": "ATL", "arrivals": 1200},
                        {"year": 2023, "month": 1, "airport": "JFK", "arrivals": 1100},
                        {"year": 2023, "month": 1, "airport": "LAX", "arrivals": 1000},
                        {"year": 2023, "month": 1, "airport": "ORD", "arrivals": 950},
                        {"year": 2023, "month": 1, "airport": "DFW", "arrivals": 1020},
                        {"year": 2023, "month": 1, "airport": "DEN", "arrivals": 980},
                        {"year": 2023, "month": 1, "airport": "SFO", "arrivals": 990},
                        {"year": 2023, "month": 1, "airport": "SEA", "arrivals": 970},
                        {"year": 2023, "month": 1, "airport": "MIA", "arrivals": 1010},
                        {"year": 2023, "month": 1, "airport": "BOS", "arrivals": 960},

                        {"year": 2022, "month": 1, "airport": "ATL", "arrivals": 1150},
                        {"year": 2022, "month": 1, "airport": "JFK", "arrivals": 1080},
                        {"year": 2022, "month": 1, "airport": "LAX", "arrivals": 980},
                        {"year": 2022, "month": 1, "airport": "ORD", "arrivals": 940},
                        {"year": 2022, "month": 1, "airport": "DFW", "arrivals": 1000},
                        {"year": 2022, "month": 1, "airport": "DEN", "arrivals": 960},
                        {"year": 2022, "month": 1, "airport": "SFO", "arrivals": 970},
                        {"year": 2022, "month": 1, "airport": "SEA", "arrivals": 950},
                        {"year": 2022, "month": 1, "airport": "MIA", "arrivals": 1000},
                        {"year": 2022, "month": 1, "airport": "BOS", "arrivals": 940},

                        {"year": 2023, "month": 2, "airport": "ATL", "arrivals": 1250},
                        {"year": 2023, "month": 2, "airport": "JFK", "arrivals": 1150},
                        {"year": 2023, "month": 2, "airport": "LAX", "arrivals": 1050},
                        {"year": 2023, "month": 2, "airport": "ORD", "arrivals": 970},
                        {"year": 2023, "month": 2, "airport": "DFW", "arrivals": 1080},
                        {"year": 2023, "month": 2, "airport": "DEN", "arrivals": 1020},
                        {"year": 2023, "month": 2, "airport": "SFO", "arrivals": 1010},
                        {"year": 2023, "month": 2, "airport": "SEA", "arrivals": 990},
                        {"year": 2023, "month": 2, "airport": "MIA", "arrivals": 1030},
                        {"year": 2023, "month": 2, "airport": "BOS", "arrivals": 980},

                        {"year": 2022, "month": 2, "airport": "ATL", "arrivals": 1200},
                        {"year": 2022, "month": 2, "airport": "JFK", "arrivals": 1100},
                        {"year": 2022, "month": 2, "airport": "LAX", "arrivals": 1020},
                        {"year": 2022, "month": 2, "airport": "ORD", "arrivals": 950},
                        {"year": 2022, "month": 2, "airport": "DFW", "arrivals": 1050},
                        {"year": 2022, "month": 2, "airport": "DEN", "arrivals": 1000},
                        {"year": 2022, "month": 2, "airport": "SFO", "arrivals": 995},
                        {"year": 2022, "month": 2, "airport": "SEA", "arrivals": 970},
                        {"year": 2022, "month": 2, "airport": "MIA", "arrivals": 1010},
                        {"year": 2022, "month": 2, "airport": "BOS", "arrivals": 960}
])

    airports_dao=AirportsDAO(mock_db)
    average_top_data=await airports_dao.get_top_bottom_by_arrivals_average(-1,1)

    assert len(average_top_data)==10

    assert average_top_data[0]["airport"]=="ATL"
    assert average_top_data[1]["airport"]=="JFK"



    average_top_data=await airports_dao.get_top_bottom_by_arrivals_average(1,1)

    assert len(average_top_data)==10

    assert average_top_data[0]["airport"]=="ORD"
    assert average_top_data[1]["airport"]=="BOS"

    empty_data=await airports_dao.get_top_bottom_by_arrivals_average(1,7)

    assert len(empty_data)==0


    empty_data=await airports_dao.get_top_bottom_by_arrivals_average(1,3)

    assert len(empty_data)==0


    empty_data=await airports_dao.get_top_bottom_by_arrivals_average(1,4)

    assert len(empty_data)==0


    empty_data=await airports_dao.get_top_bottom_by_arrivals_average(1,5)

    assert len(empty_data)==0


    empty_data=await airports_dao.get_top_bottom_by_arrivals_average(1,6)

    assert len(empty_data)==0

@pytest.mark.asyncio
async def test_get_average_month_arrival_by_airport():
    mock_client = mongomock.MongoClient()
    mock_db = mock_client["test_db"]

    mock_db[AIRPORTS_COLLECTION].insert_many([
        {"year": 2023, "month": 1, "airport": "ATL", "arrivals": 1200},
        {"year": 2022, "month": 1, "airport": "ATL", "arrivals": 1150},
        {"year": 2023, "month": 2, "airport": "ATL", "arrivals": 1250},
        {"year": 2022, "month": 2, "airport": "ATL", "arrivals": 1200},
    ])

    airports_dao = AirportsDAO(mock_db)

    result = await airports_dao.get_average_month_arrival_by_airport("ATL")

    assert isinstance(result, list)

    assert len(result) == 2

    assert result[0]["month"] == 1
    assert result[1]["month"] == 2

    assert result[0]["avg_arrivals"] == (1200 + 1150) / 2
    assert result[1]["avg_arrivals"] == (1250 + 1200) / 2
