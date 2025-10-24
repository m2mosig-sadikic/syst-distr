from kafka import KafkaProducer
import pandas as pd
import json
import time

# Lecture du dataset
df = pd.read_csv("../test.csv")  # adapte le nom à ton fichier

# Initialisation du producteur Kafka
producer = KafkaProducer(
    bootstrap_servers=['localhost:9092'],
    value_serializer=lambda v: json.dumps(v).encode('utf-8')
)

topic_name = "flights"

# Envoi des données ligne par ligne
for _, row in df.iterrows():
    message = row.to_dict()
    producer.send(topic_name, value=message)
    print(f"Sent: {message}")
    time.sleep(5)  # simule un flux (2 messages/seconde)

producer.flush()
producer.close()
