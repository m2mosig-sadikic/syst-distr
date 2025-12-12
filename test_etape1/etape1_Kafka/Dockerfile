FROM python:3.11-slim

WORKDIR /kafka

COPY producer.py .
COPY requirements.txt .

COPY ./dataset/2007.csv ./dataset/2007.csv

ENV TOPIC_NAME="flights"
ENV BOOTSTRAP_SERVERS='host.docker.internal:9092'

RUN pip install --no-cache-dir -r ./requirements.txt


CMD ["python3", "producer.py"]
