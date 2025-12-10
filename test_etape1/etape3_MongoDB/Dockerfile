FROM python:3.11-slim

WORKDIR /kafka

COPY db_init.py .
COPY requirements.txt .

ENV MONGO_URI="mongodb://host.docker.internal:27017/"
ENV MONGO_DB="flights"

RUN pip install --no-cache-dir -r ./requirements.txt


CMD ["python3", "db_init.py"]
