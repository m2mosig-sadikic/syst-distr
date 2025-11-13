from pymongo import MongoClient
from app.core.config import MONGO_URI, MONGO_DB
from app.core.logger import logger

try:
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    db = client[MONGO_DB]
    # test connection immediately
    client.admin.command("ping")
    logger.info("Connected to MongoDB successfully")
except Exception as e:
    logger.error("Failed to connect to MangoDB")
