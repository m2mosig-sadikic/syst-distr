## Analyses effectuées

### 1. Analyses de base (statistiques descriptives)
- Nombre total de vols, vols annulés, vols détournés.

---

### 2. Visualisations temporelles / spatiales
Mettre en évidence les tendances dans le temps et l'espace
- Nombre de vols par **jour de la semaine / mois / État / ville / aéroport** pour observer la saisonnalité.

---

### 3. Comparaisons entre compagnies et aéroports
- Moyenne du **temps de vol (AirTime)** par compagnie.  
- Classement des **compagnies aériennes les plus ponctuelles** (moyenne de `ArrDelay` et `DepDelay`) / Moyenne des retards par compagnie.  
- **Taux d’annulation (%)** par compagnie.  
- **Top 10 des aéroports** avec le plus de retards ou d’annulations.

---

### 4. Analyse des causes de retard
- Répartition des causes de retard : `CarrierDelay`, `WeatherDelay`, `NASDelay`, `SecurityDelay`, `LateAircraftDelay`.  
  → Diagramme en barres ou en secteurs pour visualiser la part de chaque cause.  
- Identifier les **facteurs les plus influents sur le retard total**.

---

### 5. Analyses avancées / Machine Learning (optionnel)
- **Prédiction du retard d’un vol** (modèle de régression).  
- D’autres prédictions possibles (par exemple, probabilité d’annulation, durée estimée du vol, etc.).

---
