import os, sys

# Dossier courant = tests_locaux/
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))

# Dossier parent = processing/
PROCESSING_DIR = os.path.dirname(CURRENT_DIR)

# Dossier racine du projet = etape2_Dask/
ROOT_DIR = os.path.dirname(PROCESSING_DIR)

# Ajouter les chemins à sys.path s'ils ne le sont pas déjà
for path in [PROCESSING_DIR, ROOT_DIR]:
    if path not in sys.path:
        sys.path.append(path)
