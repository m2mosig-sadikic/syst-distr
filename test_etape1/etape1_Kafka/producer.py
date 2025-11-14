from kafka import KafkaProducer
import pandas as pd
import json
import time
import os

# ==============================
#  PARAMÈTRES GÉNÉRAUX
# ==============================
DATASET_PATH = "../dataset/2007.csv"
TOPIC_NAME = os.getenv("TOPIC_NAME")
BOOTSTRAP_SERVERS= os.getenv("BOOTSTRAP_SERVERS")
CHUNK_SIZE = 500
OFFSET_FILE = "producer_offset.txt"
MESSAGE_DELAY = 0.5  # secondes entre deux messages

# ==============================
#  FONCTIONS OFFSET
# ==============================
def load_last_offset():
    """Lit la dernière ligne envoyée."""
    if os.path.exists(OFFSET_FILE):
        with open(OFFSET_FILE, "r") as f:
            return int(f.read().strip())
    return 0

def save_last_offset(offset):
    """Sauvegarde la dernière ligne envoyée."""
    with open(OFFSET_FILE, "w") as f:
        f.write(str(offset))
    print(f"saved:{offset}")

# ==============================
#  INITIALISATION DU PRODUCTEUR
# ==============================
producer = KafkaProducer(bootstrap_servers=[BOOTSTRAP_SERVERS],
    value_serializer=lambda v: json.dumps(v).encode('utf-8')
)

# ==============================
#  ENVOI DES MESSAGES
# ==============================
start_offset = load_last_offset()
print(f"🔁 Reprise du streaming à partir de la ligne {start_offset}")

chunk_iter = pd.read_csv(DATASET_PATH, chunksize=CHUNK_SIZE)

try:
    for chunk_id, chunk in enumerate(chunk_iter):
        current_start = chunk_id * CHUNK_SIZE
        current_end = current_start + len(chunk)

        # Si le chunk est entièrement avant la position de reprise → on saute
        if current_end <= start_offset:
            continue

        print(f"\n📦 Envoi du chunk {chunk_id} (lignes {current_start} → {current_end - 1})")

        # Calcul du point de reprise local
        local_start = max(0, start_offset - current_start)

        for i in range(local_start, len(chunk)):
            row = chunk.iloc[i]
            message = row.to_dict()
            message["line_number"] = current_start + i  #  Numéro de ligne ajouté

            producer.send(TOPIC_NAME, value=message)
            #print(f"Sent line {message['line_number']}: {message}")
            time.sleep(MESSAGE_DELAY)

            # Sauvegarde après chaque ligne envoyée
            save_last_offset(current_start + i + 1)

except KeyboardInterrupt:
    print("\n🛑 Interruption détectée, sauvegarde de la position actuelle...")
    save_last_offset(current_start + i + 1)
    print(f"💾 Offset sauvegardé à {current_start + i + 1}")

finally:
    producer.flush()
    producer.close()
    print("✅ Arrêt propre du producteur.")

print("\n🎉 Envoi terminé avec succès.")
