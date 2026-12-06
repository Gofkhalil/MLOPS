# Prefect

`fundflow/orchestration/flows.py` relie la collecte, la préparation/validation, l'entraînement, l'évaluation, l'explicabilité, le monitoring et le tracking MLflow. Un quality gate données arrête le flux si les contrôles échouent. Les collectes identiques utilisent les métadonnées `last_modified` et l'empreinte locale pour éviter de retélécharger les classeurs inchangés.

Lancer le serveur local avec `scripts/06_start_prefect.ps1`. Les flows peuvent aussi être exécutés localement sans serveur; les deployments planifiés, notifications et commandes administratives authentifiées restent à configurer.
