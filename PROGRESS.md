# Avancement FundFlow AI

Dernière mise à jour : 2026-12-06 (Africa/Casablanca)

## Réalisé et vérifié

- Référence pédagogique de 127 pages extraite et mise en matrice dans `docs/TP_COVERAGE.md`.
- Source officielle AMMC sur data.gov.ma : 560 ressources Excel récupérées (2016–2026), 0 erreur de téléchargement ou parsing, empreintes SHA-256 conservées.
- Dataset canonique réel : 3 318 lignes, six catégories, dates 2016-01-04 à 2026-11-20; ressources brutes et données préparées exclues de Git et suivies par DVC.
- Splits chronologiques : train 2016–2023, validation 2024–2025, test 2026; cible au prochain jour exact de publication, sans lecture du test pendant la sélection.
- Régression manuelle et FLAML, classification de direction et score de risque entraînés. Le quality gate sélectionne `flaml_budget_15s`, `logistic` et `random_forest_risk`.
- Test 2026 indépendant (204 lignes) : régression FLAML MAE 2,904 points, RMSE 5,208, R² 0,238; direction F1 0,693, ROC-AUC 0,738; risque F1 0,294, précision 0,357, rappel 0,250.
- DVC `repro` terminé sur collect/prepare/train/automl/quality_gate/evaluate. Cache local distant configuré dans le dossier voisin `MLOPS-dvc-cache` et push local vérifié.
- MLflow local : expériences, métadonnées, modèles sérialisés; modèles retenus publiés avec alias `candidate`, dont l’adaptateur pyfunc pour le bundle FLAML.
- Flow Prefect complet exécuté sur serveur local : collecte sans nouveau téléchargement (560 découverts), préparation, entraînement, quality gate, test, permutation importance, monitoring et tracking terminés.
- API FastAPI vérifiée avec `/health` (200), prédiction sans clé (401) et prédiction authentifiée sur l’observation réelle Actions du 2026-11-20 (200).
- Django `check` passe; compte administrateur créé depuis des identifiants aléatoires dans `.env`; accueil, connexion et tableau de bord après authentification retournent 200.
- Explications permutation, SHAP local et LIME recalculées pour le modèle FLAML sélectionné sur Actions 2026-11-20. Le rapport LIME garde sa faible fidélité comme limite.
- 5 workflows Orange construits en `.ows` et parsés par Orange; aucun contrôle graphique/interaction n’a été fait.
- Présentation française 35 scènes construite et servie par Vite (HTTP 200); application mobile Expo installée, `npx tsc --noEmit` et `expo install --check` réussis; bundle Android compilé par Metro (HTTP 200).
- Docker Compose API/Django/PostgreSQL/MLflow démarré et vérifié. Services accessibles sur 8000/8001/5001; PostgreSQL existant conservé et mot de passe synchronisé.
- Kubernetes local `kind-tp-mlops` : image chargée, secret généré appliqué dans le namespace isolé `fundflow`, deployment/service appliqués, 2/2 réplicas prêts; health/readiness et prédiction authentifiée testées sur `127.0.0.1:8002` via port-forward.
- Clé API, secret Django et mot de passe PostgreSQL aléatoires enregistrés dans `.env`; utilisateur admin créé dans PostgreSQL, connexion testée, mot de passe non conservé dans les conteneurs. `.env` et `mobile/.env` sont ignorés par Git. Expo configuré pour l’IP locale 192.168.1.22.
- Environnement ciblé Python 3.12; Git initialisé. Aucun commit utilisateur ni déploiement externe réalisé.

## À terminer ou limites de vérification

- Orange Canvas n’a pas exposé de fenêtre contrôlable après lancement; ses cinq workflows restent vérifiés par le parseur Orange, pas par exécution graphique.
- L’application mobile n’a pas été vérifiée sur un téléphone/émulateur physique; son bundle Android compile et Expo est prêt sur le réseau local.
- La prédiction est expérimentale, les scores probabilistes ne sont pas calibrés, les métriques de risque restent faibles et le PSI signale une dérive à examiner.
- L’URL Wi-Fi configurée dans `mobile/.env` devra être changée si l’adresse du PC change. Aucune clé API n’est embarquée dans l’application.
- Aucune production n’est configurée.

Consulter `docs/TEST_REPORT.md` pour les commandes, résultats et réserves détaillés.

## Session de finalisation — 2026-12-05

- Correction d’affichage web : Django sert désormais `fundflow.css` en mode démo local; la feuille de style répond HTTP 200 (4 027 octets). La page d’accueil et le tableau de bord authentifié ont été observés dans Edge avec leurs graphiques Plotly et leurs tableaux.
- Tracking MLflow relié à la base locale réelle `mlflow.db` (serveur sur `127.0.0.1:5001`; le service Compose MLflow reste dans le profil optionnel `containerized`). Vérification par `MlflowClient` : 43 runs de régression, 12 de classification, 6 de risque et 3 modèles enregistrés.
- Figure de validation générée par `scripts/08_generate_mlflow_figures.py` à partir des runs MLflow enregistrés, avec données JSON de provenance : `presentation/public/figures/mlflow-validation.png` et `.json`. SHA-256 PNG : `aac7b194970f6bebee7cae914d89365e97a51538a13751b5bc7fbf9e3d1a483c`.
- Workflow réexécuté par `scripts/14_run_full_workflow.ps1` : `dvc repro` à jour, puis run Prefect `79bf8315-e572-4eac-823f-a1e122ff72bc` terminé avec les 8 tâches réussies (collecte, préparation, entraînement, quality gate, évaluation, explication, monitoring, tracking). Les modèles candidats ont été enregistrés dans MLflow.
- Présentation Vite de 42 scènes reconstruite; le build de production réussit. Captures d’écran locales fournies dans `presentation/public/screenshots/`, avec notamment les pages web, MLflow, Prefect et des diapositives.
- Vérification HTTP finale : web `8001`, CSS statique `200`, MLflow `5001`, présentation Vite `5173`, deck `4200` répondent tous `200`. Compose : API, web et PostgreSQL actifs.
- Limites : aucun déploiement de production; `runserver --insecure` est réservé à la démonstration locale. Orange Canvas n’a pas pu être exécuté graphiquement et l’app mobile n’a pas été ouverte sur un téléphone/émulateur. Vite signale encore un bundle JavaScript supérieur à 500 KB.

## Refonte et validations du 6 décembre 2026

- Django sert un tableau de bord financier et un centre MLOps distinct. Les routes MLOps et les téléchargements Orange exigent le rôle staff. Les 2 tests Django passent. Les comptes de démonstration et leurs secrets sont consignés dans le fichier local `.env`, ignoré par Git.
- Les 7 tests pytest passent. Le POST de prédiction sur Actions le 20 novembre 2026 répond 401 sans clé et 200 avec clé. Le centre MLOps peut vérifier les vrais serveurs MLflow et Prefect depuis Docker. Leurs ports locaux restent directement utilisables sur le PC, indépendamment des rôles Django.
- Docker Compose API, Django et PostgreSQL actifs. Kubernetes local : le déploiement FundFlow est prêt et ses deux pods étaient Running. TypeScript mobile passe. Aucun téléphone ni émulateur Android détecté sur cette machine pendant les vérifications.
- `dvc repro` est à jour. Run Prefect `wise-cuttlefish` (`89ddf250-f9e5-49ad-a7d4-ab5d1ec2b4ac`) terminé, huit tâches. Le registre MLflow a créé la version candidate 7 pour les trois modèles. La figure existante de validation est issue des runs du 5 décembre.
- Les cinq workflows Orange s’exécutent via leurs widgets natifs, avec tables AMMC et réglage Test on test data sur le split de validation. Les trois évaluations terminent et produisent leurs scores, consignés dans `reports/orange_execution.json`. Les trois captures du widget sont des rendus Qt de ces exécutions. Les scores Orange de validation sont distincts des métriques du test 2026.
- Connexion analyste et connexion administrateur effectuées dans le navigateur. Six lignes de prévisions vérifiées dans la réponse Django. Le centre affiche les trois services en ligne, le verrou DVC, et les métriques des 204 lignes du test. Captures de la connexion, des deux espaces, de MLflow et de Prefect conservées dans `presentation/public/screenshots/`.
- Expo a servi le bundle Android sur le port 8081, HTTP 200, 4 795 384 octets. La procédure de démonstration est dans `docs/DEMO.md`.
- Présentation native Spaces 16:9, 60 slides dont 10 annexes, 60 notes, 6 images issues du projet. Après correction des images, les 60 slides ont été rendues et revues en planches. Téléchargement PowerPoint proposé par Spaces. Copie PDF statique exportée dans `output/pdf/FundFlow-AI-Soutenance.pdf`, vérifiée à 60 pages 16:9. Le support des TP compte 127 pages.

Fichiers principaux de la refonte et des preuves : `web/dashboard/{views,urls,tests}.py`, `web/fundflow_web/{settings,urls}.py`, `web/templates/dashboard/{dashboard,mlops}.html`, `web/static/fundflow.css`, `docker-compose.yml`, `mobile/App.tsx`, `orange/{prepare_orange_data,generate_workflows,verify_workflows}.py`, les cinq `.ows`, `orange/data/manifest.json`, `reports/orange_execution.json`, `presentation/deck_content.json`, `presentation/public/screenshots/orange-*.png`, `scripts/build_soutenance_script.py`, `docs/{ORANGE_GUIDE,TP_COVERAGE,SOUTENANCE_SCRIPT}.md`.

## Test mobile sur le réseau Wi-Fi

- Refonte de l’interface mobile dans `mobile/app/index.tsx` : cartes marché, montants en milliards de MAD, historique par catégorie avec choix de 12 ou 32 publications et navigation. TypeScript et export Expo Web réussis. Prévisualisation `http://192.168.0.42:8084/?v=4` vérifiée dans le navigateur à 390 × 844 px. Le filtre de 12 publications et le changement vers la série Monétaire ont fonctionné. Capture finale dans `output/mobile/FundFlow-Mobile-v3.png`.

- Correction écran blanc : ajout de `SafeAreaProvider` à la racine Expo. TypeScript et export Web réussis. Vérification après chargement de `http://192.168.0.42:8084/?v=2` dans le navigateur : les six catégories et les 32 observations s’affichent, l’onglet Catégories fonctionne et aucun message d’erreur JavaScript du nouveau bundle n’est remonté. Expo Go sur l’iPhone signale une version de SDK incompatible.

- Mise à jour iPhone : l’adresse Wi-Fi du PC a changé vers `192.168.0.42`. Le nouveau QR ouvre Metro sur le port 8083. Le bundle iOS répond HTTP 200 avec la nouvelle adresse API. La prévisualisation Safari de l’interface Expo est servie sur le port 8084. TypeScript et export Web passent. Depuis le PC, la page, le JavaScript et les deux routes de marché répondent correctement (six catégories et 32 lignes d’historique). Le téléphone physique reste à vérifier.

- Adresse API locale actualisée dans `mobile/.env` vers `http://192.168.0.112:8000`. Serveur de test Expo démarré sur `exp://192.168.0.112:8082`. L’API et le bundle Android répondent HTTP 200 par l’adresse Wi-Fi depuis le PC. Le bundle contient la nouvelle adresse API. QR Expo dans `output/mobile/FundFlow-Expo-QR.png`. Connexion depuis le téléphone à vérifier sur l’appareil.

## Direction artistique premium à valider

- Quatre écrans pilotes ajoutés aux routes `/preview/`, `/preview/lab/`, `/preview/ops/` et `/preview/mobile/`. Les deux références fournies ont guidé le contraste, la densité et la hiérarchie. Les données, métriques et captures viennent du projet exécuté.
- Vérification Django : `manage.py check` et les deux tests de rôle passent. Les écrans analyste répondent 200, l’accès analyste à la supervision répond 302 et l’admin reçoit 200. Une date 2099 absente des publications répond 400.
- Vérification navigateur : le filtre du graphique répond, le cas Actions du 20 novembre 2026 produit une inférence via FastAPI, et le parcours mobile Web à 390 px relance une inférence. Les sorties et identifiants observés sont dans les captures `output/direction/`.
- Quatre diapositives éditables avec notes dans Spaces. Les quatre rendus ont été inspectés. Le PDF statique a été rouvert et contient quatre pages. Voir `docs/DIRECTION_ARTISTIQUE.md`.
- Fichiers principaux : `web/dashboard/{preview,urls,views}.py`, `web/templates/preview/`, `web/static/preview/` et `output/direction/`. La refonte des routes existantes, l’intégration native et les autres modes du Lab attendent la validation de la direction.

## Refonte validée et soutenance finale

- La direction des quatre diapositives est appliquée à `/dashboard/`, `/admin/ops/`, `/lab/`, à la connexion et au client Expo. Les routes pilotes ont été conservées pour les captures historiques.
- FastAPI exécute les prédictions sur les artefacts du projet. Le Lab Web propose les cinq modes. Les saisies et simulations recalculent les dérivés sur une copie. Le backtest ne retient que les labels publiés à J+7 en 2026. L’import borné gère CSV et XLSX. L’historique PostgreSQL est attaché au compte, avec comparaison, rejeu et export.
- SHAP et LIME calculés à la demande sur la régression de la requête. Le graphique en cascade SHAP comporte huit barres, vérifiées dans le navigateur sur le cas Actions du 20 novembre 2026. Le graphique What-If compare les deux inférences.
- Expo Web à 390 px a exécuté une vraie prédiction via un code temporaire. L’API mobile répond 401 sans code. La démo est servie sur `http://192.168.0.42:8086/`. L’essai iOS natif reste ouvert. Import et backtesting disponibles dans l’interface Web.
- Vérifications : 7 tests pytest, 5 tests Django, TypeScript et export Expo Web réussis. Intégration réelle des cinq modes Web, des deux méthodes d’explication, de l’import CSV, du rejeu et de l’export. La saisie négative renvoie 400 et l’accès à l’historique d’un autre compte 404. `scripts/15_start_lab.ps1` démarré et contrôlé.
- Services : Prefect `wise-cuttlefish` revérifié Completed. Kubernetes kind : 2/2 réplicas du déploiement existant. `dvc dag --dot` et `dvc status` exécutés. Le statut signale des écarts de sorties depuis la réexécution du workflow. L’image FastAPI finale a été reconstruite et démarrée. Inférence et SHAP, puis What-If et LIME, réussis en Docker.
- Nouvelle soutenance de 45 diapositives éditables avec 45 notes, rendus inspectés. PDF 16:9 avec texte sélectionnable, vérifié à 45 pages. Captures réelles dans `output/soutenance/captures/`. Lancement et scénario de secours dans `docs/LIVRAISON.md`.
- Fichiers principaux : `fundflow/api/{main,lab}.py`, `web/dashboard/{laboratory,preview,models,urls,test_laboratory}.py`, migration Django et templates/CSS/JS, `mobile/app/{index,lab}.tsx`, `mobile/src/api.ts`, `scripts/{15_start_lab.ps1,serve_mobile_preview.py}`, `presentation/{soutenance_finale.mjs,export_selectable_pdf.py}`.

## Preuves MLflow et soutenance HTML — 7 décembre 2026

- Serveur MLflow 3.18.0 démarré sur la base existante. Dix-huit captures Chromium vérifiées dans docs/evidence/mlflow, avec dimensions et empreintes SHA-256 consignées dans CAPTURE_STATUS.md.
- Présentation FundFlow_AI_Soutenance_V4_Compact_Premium.html enrichie sur les diapositives 35 à 38 et 65. Notes orales intégrées et livrées en Markdown.
- Vérification Chromium des onglets, du zoom, des annotations, des définitions, des notes et de la simulation de rollback. L’espacement au pied de la comparaison a été contrôlé après ajustement.
- Aperçu Expo Web relancé sur le Wi-Fi du PC à http://192.168.0.111:8086/. Page, bundle et données du marché vérifiés depuis le PC. Django démarré et migrations à jour pour le code mobile.
- Aperçu mobile local sur PC lancé sur http://127.0.0.1:8084/ avec accès aux données du marché.
