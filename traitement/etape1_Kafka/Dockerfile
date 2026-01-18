FROM python:3.11-slim

WORKDIR /kafka/dataset
COPY dataset/2007.csv .

WORKDIR /kafka
COPY producer.py .
COPY requirements.txt .

ENV TOPIC_NAME="flights"
ENV BOOTSTRAP_SERVERS="kafka:9092"

RUN pip install --no-cache-dir -r requirements.txt

CMD ["python3", "producer.py"]
