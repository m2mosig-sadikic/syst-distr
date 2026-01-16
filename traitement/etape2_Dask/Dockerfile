FROM python:3.11-slim

WORKDIR /dask

COPY . .

ENV KAFKA_BOOTSTRAP_SERVERS="host.docker.internal:9092"
ENV KAFKA_TOPIC="flights"
ENV MONGO_URI="mongodb://host.docker.internal:27017"
ENV MONGO_DB="flights"


RUN pip install --no-cache-dir -r ./requirements.txt


CMD ["python3", "consumer_dask.py"]
