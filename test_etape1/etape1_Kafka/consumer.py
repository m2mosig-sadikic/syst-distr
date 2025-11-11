from kafka import KafkaConsumer
import json

# ==============================
#  Paramètres généraux
# ==============================
TOPIC_NAME = "flights"
BOOTSTRAP_SERVERS = ['localhost:9092']

# ==============================
#  Initialisation du consumer
# ==============================
consumer = KafkaConsumer(
    TOPIC_NAME,
    bootstrap_servers=BOOTSTRAP_SERVERS,
    value_deserializer=lambda v: json.loads(v.decode('utf-8')),
    auto_offset_reset='latest',   #  démarre à la fin du topic
    enable_auto_commit=False      #  pas de commit = pas d’historique
)

print("🔁 En attente de nouveaux vols...\n")

# ==============================
#  Boucle principale
# ==============================
try:
    for message in consumer:
        vol = message.value
        line_number = vol.get("line_number", "N/A")
        print(f"📩 Nouveau vol reçu (ligne {line_number}) : {vol}")
except KeyboardInterrupt:
    print("\n🛑 Interruption utilisateur — arrêt propre du consumer.")
finally:
    consumer.close()
    print("✅ Consumer arrêté correctement.")
