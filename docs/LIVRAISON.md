# Démonstration finale FundFlow AI

## Ouvrir le projet

- [Marché](http://localhost:8001/dashboard/) et [Prediction Lab](http://localhost:8001/lab/) depuis le PC.
- [Supervision](http://localhost:8001/admin/ops/) avec le compte administrateur.
- [Historique](http://localhost:8001/lab/history/) pour consulter, comparer, rejouer et exporter les tests du compte connecté.
- [Mobile Expo Web](http://192.168.0.42:8086/) depuis un téléphone sur le même Wi-Fi. Générer un code sur [Connecter le mobile](http://localhost:8001/lab/mobile/) depuis le PC, puis saisir ses six chiffres dans **Tester** et lancer la prédiction. Le code expire après 5 minutes et ne sert qu’une fois. La session mobile dure ensuite 30 minutes.

## Rejouer devant le jury

1. Dans **Historique**, choisir **Actions**, **20 novembre 2026**, puis lancer la prédiction. Montrer la date cible, les trois sorties et l’identifiant de requête.
2. Dans **Simulation What-If**, saisir **5 000 000 000 MAD** de souscriptions en conservant la même observation. Comparer la sortie initiale et le scénario hypothétique. Les valeurs AMMC sont conservées.
3. Sélectionner **Contributions SHAP** et lancer le calcul. Examiner la référence, le graphique en cascade et la liste des contributions. Pour LIME, lire le R² du modèle local avant d’interpréter le résultat.
4. Dans **Backtesting**, sélectionner **Actions**, **1er janvier au 20 novembre 2026**, **Régression**. Les 34 cibles exactes observées forment une fenêtre d’une seule catégorie. Le R² de cette fenêtre est négatif.
5. Dans **Importer un fichier**, télécharger l’exemple CSV, contrôler l’aperçu, exécuter puis exporter. L’historique appartient au compte.

Scénario de secours si un service répond mal : afficher le PDF et les captures du dossier `output/soutenance/captures/`, en précisant au jury qu’elles proviennent d’exécutions enregistrées.

## Relancer

Depuis `D:\projects\MLOPS`, démarrer Docker Desktop puis lancer `.\scripts\15_start_lab.ps1 -LanIp 192.168.0.42`. Si l’adresse Wi-Fi change, remplacer l’IP par celle du PC. Compose lance FastAPI, Django et PostgreSQL et le script prépare Expo Web. Sur une nouvelle machine ou après modification de l’API, ajouter `-Build` pour construire l’image. Les modèles et les publications ne sont pas recalculés au lancement.

## Vérifications et portée

- Tests Python : 7 réussis. Django : 5 réussis, dont rôles, isolation, validation XLSX et accès mobile par code.
- Tests intégrés : les cinq modes, l’import CSV, une saisie négative refusée, le rejeu, l’export et l’inférence dans Expo Web ont été exécutés. L’installation iOS native reste à vérifier.
- Le parcours Expo prend en charge l’historique, la saisie manuelle, le What-If et SHAP/LIME. L’import et le backtesting restent accessibles depuis le Lab Web.
- Le run Prefect `wise-cuttlefish` et les deux réplicas Kubernetes ont été revérifiés. `dvc status` signale des sorties modifiées depuis le verrou, après les exécutions du workflow.
- Les rapports de risque et de dérive justifient une analyse humaine. Les résultats restent expérimentaux.

## Soutenance

Le PowerPoint éditable contient 45 diapositives avec notes. Le PDF de la même composition conserve le texte sélectionnable. Les captures des applications et des outils sont issues du projet exécuté. Le support pédagogique détaillé est dans [la matrice des onze TP](TP_COVERAGE.md).
