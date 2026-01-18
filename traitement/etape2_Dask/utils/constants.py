"""
===========================================================
Constantes globales du projet SDTD
-----------------------------------------------------------
Contient les clés, schémas et tailles communes utilisées
par les différents modules (Kafka, Dask, MongoDB...).
===========================================================
"""

# ==============================
# Champs essentiels du dataset
# ==============================
FLIGHT_COLUMNS = [
    "Year",
    "Month",
    "DayofMonth",
    "DayOfWeek",
    "DepTime",
    "CRSDepTime",
    "ArrTime",
    "CRSArrTime",
    "UniqueCarrier",
    "FlightNum",
    "TailNum",
    "ActualElapsedTime",
    "CRSElapsedTime",
    "AirTime",
    "ArrDelay",
    "DepDelay",
    "Origin",
    "Dest",
    "Distance",
    "TaxiIn",
    "TaxiOut",
    "Cancelled",
    "CancellationCode",
    "Diverted",
    "CarrierDelay",
    "WeatherDelay",
    "NASDelay",
    "SecurityDelay",
    "LateAircraftDelay"
]

# ==============================
# Kafka → Dask Batch Config
# ==============================
#DEFAULT_BATCH_SIZE = 100      # Nombre de messages à traiter en une fois
#DEFAULT_BATCH_TIMEOUT = 10    # Temps max (sec) avant de forcer le traitement

# ==============================
# Jours de la semaine
# ==============================
DAYS_OF_WEEK = {
    1: "Lundi",
    2: "Mardi",
    3: "Mercredi",
    4: "Jeudi",
    5: "Vendredi",
    6: "Samedi",
    7: "Dimanche",
}
