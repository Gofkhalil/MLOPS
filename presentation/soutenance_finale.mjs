import fs from 'node:fs/promises';

const capture = 'output/soutenance/captures/';
const evidence = 'presentation/public/screenshots/';
const deck = [
  {kind:'cover', title:'FundFlow AI', notes:'Présenter le cas des OPCVM marocains. L’enjeu est de vérifier la chaîne depuis une publication jusqu’à une prévision expérimentale. La vignette de couverture est conceptuelle.'},
  {kind:'steps', section:'Plan', title:'Du marché à la démonstration', data:[
    ['Comprendre','Marché, objectifs et protocole'], ['Entraîner','Machine Learning, FLAML et Orange'],
    ['Industrialiser','DVC, MLflow, Prefect et déploiement'], ['Démontrer','Prediction Lab, mobile, résultats et limites'],
  ],notes:'Le jury verra la source, la méthode de sélection et une inférence réelle avant les résultats de test.'},
  {kind:'divider', section:'01 / Données', title:'Comprendre le marché et son calendrier', subtitle:'Les publications AMMC déterminent les observations et les dates cibles.',notes:'Poser le vocabulaire avant les métriques et rappeler que les agrégats représentent des catégories financières.'},
  {kind:'compare', section:'Données', title:'Les actifs nets et les flux mesurent deux choses', data:[
    ['Actifs nets','Un stock','Valeur agrégée des fonds à la date de publication.'], ['Flux net','Une variation due aux mouvements','Souscriptions moins rachats sur la période.'],
  ],notes:'Une hausse des actifs nets peut venir de la performance autant que du flux. Le projet ne déduit donc pas les souscriptions de la variation du stock.'},
  {kind:'metrics', section:'Données', title:'560 ressources officielles alimentent le projet', data:[
    ['560','Ressources Excel','Inventaire CKAN des publications AMMC.'], ['3 318','Observations','Lignes agrégées par date et catégorie.'], ['6','Catégories','Historique 2016–2026.'],
  ],notes:'Les chiffres viennent de data/reference/download_manifest.json et orange/data/manifest.json. Les ressources restent immuables et sont identifiées par SHA-256.'},
  {kind:'steps', section:'Données', title:'Chaque observation garde son origine', data:[
    ['Collecter','Ressources AMMC via CKAN'], ['Harmoniser','Dates, catégories, unités et schéma'],
    ['Vérifier','Contrôles qualité et valeurs manquantes'], ['Versionner','Manifeste, SHA-256 et sorties DVC'],
  ],notes:'Faire le lien entre les classeurs bruts, la table canonique et ses dérivés. Les lignes incomplètes restent identifiées et le pipeline traite les valeurs manquantes.'},
  {kind:'compare', section:'Données', title:'La cible existe seulement si J+7 a été publié', data:[
    ['Variables d’entrée','Observées à t','Actifs, flux, catégorie, retards et fenêtres strictement passées.'],
    ['Cible','Publication exacte à t+7','Ratio du flux futur rapporté aux actifs de la date d’observation.'],
  ],notes:'Aucune interpolation et aucune substitution par la prochaine date disponible si t+7 manque. Source : fundflow/data/features.py, build_exact_horizon_labels.'},
  {kind:'steps', section:'Données', title:'La séparation temporelle protège le test', data:[
    ['2016–2023','Entraînement et seuils de risque'], ['2024–2025','Validation et sélection des candidats'], ['2026','Test indépendant, aucun réglage'],
  ],notes:'La date d’observation et la date cible appartiennent à la partition utilisée lorsqu’on mesure le test. Les informations futures ne construisent pas les variables.'},
  {kind:'divider', section:'02 / Machine Learning', title:'Estimer le flux et qualifier le signal', subtitle:'Trois modèles répondent à trois questions différentes.',notes:'Expliquer la différence entre un montant de régression, une classe et un score exploratoire.'},
  {kind:'steps', section:'Modèles', title:'Trois sorties répondent à trois questions', data:[
    ['Régression','Quel ratio de flux net à J+7 ?'], ['Direction','Une sortie nette est-elle probable ?'], ['Risque','Le cas ressemble-t-il à une sortie exceptionnelle ?'],
  ],notes:'Le seuil de risque dépend d’un quantile calculé sur le train par catégorie. Les scores ne sont pas calibrés et les modèles peuvent donner des signaux différents.'},
  {kind:'compare', section:'AutoML', title:'FLAML explore les modèles sous une limite de temps', data:[
    ['Référence','Persistance','Le dernier signal sert de point de comparaison sur validation.'],
    ['AutoML','Budget de 15 secondes','Le quality gate retient flaml_budget_15s parmi les candidats admissibles.'],
  ],notes:'FLAML explore les configurations dans le budget fixé. La sélection reste chronologique et la mesure du test 2026 est distincte. Source : reports/quality_gate.json.'},
  {kind:'capture', section:'Orange', title:'Orange ouvre la validation dans un workflow graphique', file:evidence+'orange-02_regression.png', labels:['2 130 lignes d’entraînement','540 lignes de validation','Jeu fourni à Test and Score'],notes:'Le widget utilise les tables préparées AMMC. Les cinq workflows natifs se sont exécutés. Les scores affichés relèvent de la validation, pas du holdout 2026. Source : reports/orange_execution.json.'},
  {kind:'divider', section:'03 / MLOps', title:'Relier les calculs, les versions et les exécutions', subtitle:'DVC, MLflow et Prefect documentent chacun une partie du cycle.',notes:'Expliquer les rôles distincts des outils avant d’ouvrir les preuves d’exécution.'},
  {kind:'dag', section:'Git et DVC', title:'Le DAG rend les dépendances explicites', notes:'DAG issu de dvc dag --dot. Git conserve le code et DVC déclare les entrées, commandes et sorties. Le statut actuel signale des sorties modifiées après la réexécution Prefect.'},
  {kind:'compare', section:'Git et DVC', title:'Le verrou identifie un état précis des données', data:[
    ['Git','Code et configuration','Les transformations, paramètres et tests sont versionnés avec le projet.'],
    ['DVC','Données et calculs','Le verrou décrit les empreintes. Le statut signale les écarts après une exécution externe.'],
  ],notes:'Le pipeline complet a déjà été exécuté. Le dvc status de cette session détecte des modifications de sorties et dépendances. Ne pas annoncer un cache entièrement à jour.'},
  {kind:'capture', section:'MLflow', title:'Les expériences sont rangées par tâche', file:evidence+'mlflow-2026-12-06.png',labels:['Tracking des essais','Métriques et artefacts','Classification, régression et risque'],notes:'La capture a été prise sur le serveur MLflow du projet. Un run est une exécution documentée. Le registre suit séparément les versions candidates.'},
  {kind:'steps', section:'MLflow', title:'Le registre prépare une décision de promotion', data:[
    ['Run','Paramètres, métriques et artefact'], ['Quality gate','Comparaison à des baselines et seuils techniques'], ['Candidate','Version admissible à la revue'], ['Décision','Promotion et rollback demandent une validation'],
  ],notes:'Le gate contrôle l’admissibilité technique. Le déploiement local présente un résultat expérimental et le projet ne promeut pas automatiquement en production.'},
  {kind:'capture', section:'Prefect', title:'Prefect a exécuté les huit tâches du cycle',file:evidence+'prefect-2026-12-06.png',labels:['wise-cuttlefish','État Completed','8 tâches observées'],notes:'Run 89ddf250-f9e5-49ad-a7d4-ab5d1ec2b4ac. Montrer la chronologie collecte, préparation, entraînement, gate, évaluation, explication, monitoring et tracking.'},
  {kind:'compare', section:'Orchestration', title:'Un statut d’exécution et une date servent à l’audit',data:[
    ['Flow réussi','Completed','Le run et ses tâches sont consultables dans Prefect.'],
    ['Production','Planification à définir','La démonstration locale est déclenchée à la demande.'],
  ],notes:'Un flow relie des tâches Python, un déploiement définit comment lancer un flow et un worker exécute les travaux planifiés. Ici, l’exécution à la demande est la preuve disponible.'},
  {kind:'divider', section:'04 / Explicabilité', title:'Expliquer une prédiction identifiable', subtitle:'SHAP et LIME sont calculés sur la demande et la version correspondantes.',notes:'Le projet fournit des contributions locales pour la régression. Elles expliquent le comportement du modèle, pas les causes économiques.'},
  {kind:'compare', section:'Explicabilité', title:'SHAP et LIME éclairent une même sortie différemment',data:[
    ['SHAP','Décomposer le score','Une valeur de référence et des contributions signées reconstruisent le ratio estimé.'],
    ['LIME','Construire une approximation','Un modèle local simple est ajusté autour du cas. Le R² local renseigne la fidélité.'],
  ],notes:'Le référentiel vient du train, avant la date d’observation. Une valeur manquante peut rendre LIME indisponible. Ne pas généraliser un résultat local à toutes les catégories.'},
  {kind:'capture', section:'Explicabilité', title:'Le Lab calcule les contributions SHAP à la demande',file:capture+'shap.png',labels:['Référence et ratio prédit','Contributions signées','Assocations propres au modèle'],notes:'Capture de la demande Actions du 20 novembre. L’explication est produite avec le modèle de la requête et un échantillon de référence d’entraînement. Source : endpoint lab/predict.'},
  {kind:'divider', section:'05 / Applications',title:'Rendre le calcul testable en direct',subtitle:'Le Web et Expo utilisent les mêmes modèles par FastAPI.',notes:'Passer des outils d’ingénierie aux interfaces, en rappelant que la clé d’inférence reste côté serveur.'},
  {kind:'steps', section:'Architecture',title:'La demande traverse quatre frontières',data:[
    ['Session','Django vérifie l’utilisateur'], ['Validation','Date, catégorie et paramètres'], ['FastAPI','Inférence sur les artefacts'], ['Historique','Résultat et version conservés'],
  ],notes:'Le rôle staff protège l’administration. Les historiques sont personnels. Le client Expo emploie un code temporaire et le serveur appelle FastAPI avec la clé API.'},
  {kind:'compare', section:'Déploiement',title:'Compose et Kubernetes ont des rôles distincts',data:[
    ['Docker Compose','Services de démonstration','Django, PostgreSQL, FastAPI et un serveur MLflow local.'],
    ['Kubernetes kind','Disponibilité du service API','2 réplicas prêts observés dans le namespace fundflow.'],
  ],notes:'La démonstration Kubernetes vérifie le déploiement API existant avec kubectl. La version de démonstration du Lab a été vérifiée séparément. Ne pas présenter le cluster local comme une production.'},
  {kind:'capture', section:'Web analyste',title:'Le tableau de marché met les chiffres clés en premier',file:capture+'marche.png',labels:['Actifs, flux et fonds','Courbe et sélection temporelle','Répartition AMMC'],notes:'Montrer le total observé à la dernière date et rappeler que l’allocation vient des catégories de la publication. Le sélecteur modifie le nombre de points réellement affichés.'},
  {kind:'capture', section:'Web administrateur',title:'La supervision rapproche santé et qualité',file:capture+'admin.png',labels:['Test indépendant 2026','Dérive PSI','Santé HTTP des services'],notes:'La console ne présente pas un historique simulé de performance. Les états affichés sont mesurés au chargement et les métriques viennent des rapports.'},
  {kind:'capture', section:'Prediction Lab',title:'Une observation publiée déclenche une inférence',file:capture+'lab.png',labels:['Date et catégorie réelles','Trois sorties des modèles','ID, version et latence'],notes:'Exécuter Actions au 20 novembre 2026 devant le jury. La régression et la direction possèdent des objectifs distincts. La capture décrit une exécution réelle.'},
  {kind:'capture', section:'Simulation What-If',title:'Le scénario mesure l’effet d’une modification',file:capture+'whatif.png',labels:['Montants hypothétiques','Variables dérivées recalculées','Deux appels de prédiction'],notes:'Le scénario de démonstration remplace les souscriptions par 5 milliards de MAD. L’écart est calculé entre deux sorties réelles du modèle. La modification ne touche jamais la table AMMC.'},
  {kind:'capture', section:'Backtesting',title:'Le backtest confronte les prédictions au réalisé',file:capture+'backtest.png',labels:['Actions, 34 dates évaluées','Cibles exactes à J+7','R² de la fenêtre : −1,841'],notes:'Le résultat de la fenêtre Actions ne représente pas la performance de tout le test 2026. Le R² négatif signale une faible généralisation sur cette catégorie. Source : capture et réponse du backtest.'},
  {kind:'steps', section:'Import et historique',title:'Les tests sont vérifiables et rejouables',data:[
    ['Importer','CSV ou XLSX, 20 lignes maximum'], ['Prévisualiser','Vérifier les types et les publications'], ['Exécuter','Appels bornés aux modèles'], ['Conserver','Historique par compte et export JSON'],
  ],notes:'Le scénario import CSV a été exécuté du contrôle au rejeu. Les extensions, les lignes, les champs et les formules sont contrôlés. Les tests restent attachés au compte.'},
  {kind:'capture', section:'Historique',title:'Chaque compte retrouve ses propres tests',file:capture+'historique.png',labels:['Filtrer par catégorie et date','Comparer deux résultats','Rejouer et exporter'],notes:'L’isolation a été testée en demandant l’export et le rejeu depuis un autre compte. Le serveur a répondu 404 dans les deux cas.'},
  {kind:'mobile',section:'Expo et mobile',title:'La prédiction fonctionne dans la vue mobile Expo',data:[capture+'mobile-marche.png',capture+'mobile-resultat.png'],notes:'Les captures proviennent du client React Native compilé pour le Web, à 390 px. L’inférence a traversé le code temporaire, Django et FastAPI. Le parcours iOS physique reste à vérifier.'},
  {kind:'divider', section:'06 / Évaluation',title:'Présenter les résultats avec leurs limites',subtitle:'La performance tient au protocole, à la fenêtre et au type de décision.',notes:'Présenter le holdout 2026 complet, après avoir montré le backtest d’une seule catégorie.'},
  {kind:'metrics',section:'Test 2026',title:'La régression explique une part modeste de la variance',data:[
    ['2,904','MAE','Erreur absolue moyenne, en points de ratio.'], ['5,208','RMSE','Sensibilité accrue aux grandes erreurs.'], ['0,238','R²','Variance expliquée relative.'],
  ],notes:'Résultats sur l’ensemble du test indépendant de 204 lignes, issus de reports/test_metrics.json. Comparer avec le backtest Actions uniquement si on précise les périmètres.'},
  {kind:'compare',section:'Test 2026',title:'La détection de risque manque encore des événements',data:[
    ['Direction','F1 0,693','Rappel 0,823, précision 0,598 et ROC-AUC 0,738.'],
    ['Risque','F1 0,294','Rappel 0,250 et précision 0,357 sur le holdout.'],
  ],notes:'La mesure de risque ne suffit pas à une alerte décisionnelle. Les probabilités ne sont pas calibrées. Source : reports/test_metrics.json.'},
  {kind:'compare',section:'Monitoring',title:'Le PSI déclenche une investigation',data:[
    ['Référence','Train par déciles','Comparer la distribution des variables à l’année récente.'],
    ['Signal','Actifs nets : PSI 7,73','Vérifier changements d’échelle, de périmètre et de comportement.'],
  ],notes:'Le PSI est un indicateur de déplacement et pas une métrique de précision. Le rapport marque les variables au-dessus du seuil exploratoire de 0,2. Source : reports/monitoring.json.'},
  {kind:'steps',section:'Tests',title:'Les vérifications couvrent les parcours à démontrer',data:[
    ['Python','Tests existants du pipeline et de l’API'], ['Web','Rôle, formulaire, import et isolation'], ['Mobile','Export Expo et inférence dans le navigateur'], ['Infra','Prefect terminé et 2 pods Kubernetes prêts'],
  ],notes:'Le parcours Expo a été vérifié via navigateur et API locale. L’installation native iOS n’est pas validée. Les commandes sont consignées dans PROGRESS.md.'},
  {kind:'compare',section:'Limites',title:'Les prochaines validations portent sur le risque et l’exploitation',data:[
    ['Modèles','Stabilité et calibration','Examiner la dérive et tester plus finement les fenêtres par catégorie.'],
    ['Exploitation','Déploiement supervisé','Finaliser l’essai iOS physique et aligner les sorties DVC après les exécutions.'],
  ],notes:'Le serveur est une démo locale. Les résultats ne sont pas des recommandations. La version d’Expo Go du téléphone a signalé une incompatibilité et Safari est disponible pour la démonstration.'},
  {kind:'steps',section:'Démonstration',title:'Un parcours de soutenance en quatre actions',data:[
    ['Ouvrir','Marché et provenance AMMC'], ['Prédire','Actions, 20 novembre 2026'], ['Comparer','Modifier une entrée en What-If'], ['Expliquer','Ouvrir SHAP puis l’historique'],
  ],notes:'Scénario de secours : ouvrir les captures réelles de l’exécution si un service ne répond pas et identifier clairement qu’il s’agit d’une preuve enregistrée.'},
  {kind:'divider',section:'Conclusion',title:'Merci pour votre attention',subtitle:'Questions / Réponses',notes:'Revenir à la chaîne complète : traçabilité de la source, validation chronologique et prévision expérimentale. Inviter aux questions.'},
  {kind:'list',section:'Annexes · TP',title:'Couverture des TP 1 à 6',data:[
    ['TP 1–2','MLflow Tracking, données officielles et quality gate'],['TP 3–4','Registre, API et versionnement DVC'],['TP 5–6','FLAML, Orange et évaluation indépendante'],
  ],notes:'Matrice détaillée : docs/TP_COVERAGE.md, avec correspondance des pages et preuves. TP 5 Orange est désormais exécuté avec les widgets natifs.'},
  {kind:'list',section:'Annexes · TP',title:'Couverture des TP 7 à 11',data:[
    ['TP 7–8','Orchestration Prefect et interprétation SHAP/LIME'],['TP 9–10','Compose, Kubernetes et FastAPI'],['TP 11','Interface Django et client mobile Expo'],
  ],notes:'Le cluster local possède deux réplicas prêts. Le client Expo fonctionne dans le navigateur et l’essai iOS natif reste à faire.'},
  {kind:'list',section:'Annexes · Glossaire',title:'Les termes essentiels pour le jury',data:[
    ['Leakage','Utilisation d’une information indisponible au moment de prédire'],['DAG','Graphe de dépendances sans cycle'],['Candidate','Alias d’une version prête pour revue'],['Holdout','Jeu réservé à l’évaluation finale'],
  ],notes:'Citer les référentiels précis des mesures et distinguer validation et test. Les définitions complètes sont dans les notes de soutenance.'},
  {kind:'list',section:'Annexes · Jury',title:'Questions pour expliquer les choix du projet',data:[
    ['Pourquoi DVC et Prefect ?','Versions et calculs d’un côté, suivi d’exécution de l’autre.'],['Pourquoi séparer les dates ?','Reproduire une prédiction comme si le futur n’était pas connu.'],['Pourquoi SHAP et LIME ?','Décomposition du modèle et approximation du voisinage.'],['Le score crée une alerte ?','Il crée un signal expérimental à examiner.'],
  ],notes:'Expliquer les limites avant d’argumenter une possible suite métier. Le support oral détaillé fournit des questions supplémentaires.'},
];

export const P = {
  white:'#F6F8FC', ink:'#10182B', medium:'#405371', violet:'#6245CB', mint:'#54EED8',
  night:'#0B1426', navy:'#17253A', border:'#DCE4F0', pale:'#EAE6FC', soft:'#BBC8DF',
};

export function layoutDeck() {
  return deck.map((page, index) => {
    const dark = page.kind === 'divider' || page.kind === 'dag';
    const ops = [];
    const box = (x,y,w,h,fill,stroke=null,corner=0) => ops.push({type:'box',x,y,w,h,fill,stroke,corner});
    const text = (value,x,y,w,h,size=18,color=P.ink,bold=false) => ops.push({type:'text',value,x,y,w,h,size,color,bold});
    const image = (file,x,y,w,h) => ops.push({type:'image',file,x,y,w,h});
    const arrow = (x,y,w=34) => text('→',x,y,w,30,23,dark?P.mint:P.violet,true);
    if (page.kind === 'cover') {
      box(765,0,515,720,P.night);
      box(759,0,6,720,P.violet);
      for (const [i,h] of [12,20,28].entries()) box(58+i*12,86-h,8,h,P.violet,null,2);
      text('FUNDFLOW AI',103,62,260,28,13,P.ink,true);
      box(58,124,440,32,P.pale,null,8);
      text('PROJET MLOPS · DÉPLOIEMENT D’APPLICATIONS INTELLIGENTES',69,133,416,18,8.5,P.violet,true);
      text(page.title,54,178,693,93,57,P.ink,true);
      text('Plateforme intelligente de prédiction financière et d’automatisation du cycle de vie des modèles Machine Learning',58,287,650,110,23,P.medium);
      box(58,422,638,1,P.border);
      text('RÉALISÉ PAR',58,447,290,25,11,P.violet,true);
      text('Rafik Mohamed Khalil\nIlias Farah',58,481,320,70,17,P.ink,true);
      text('ENCADRÉ PAR',423,447,275,23,11,P.violet,true);
      text('…………………………',423,480,270,35,16,P.medium);
      text('Année universitaire 2026–2027',58,607,640,40,16,P.ink,true);
      for (const [i,h] of [42,72,56,112,158,197,250].entries()) box(867+i*43,465-h,26,h,i>3?P.mint:i%2?'#8D77EF':'#3C799E',null,8);
      for (let n=0;n<4;n++) box(830,505+n*10,335+n*10,1,'#2A4862');
      text('Données  /  Modèles  /  Mise en service',831,574,403,42,14,P.soft,true);
      return {background:P.white,ops,notes:page.notes};
    }
    if (page.kind === 'divider') {
      text(page.section.toUpperCase(),65,80,1100,29,14,P.mint,true);
      box(65,143,90,5,P.mint);
      text(page.title,65,211,800,150,43,P.white,true);
      text(page.subtitle,65,410,807,105,21,P.soft);
      for (const [i,y] of [120,185,250,315,380,445].entries()) {
        box(913+(i%3)*33,y,240-(i%3)*27,11,i%2?'#5241A1':'#286776',null,5);
      }
    } else {
      text(page.section.toUpperCase(),54,34,1171,22,11,dark?P.mint:P.violet,true);
      text(page.title,54,69,1170,90,32,dark?P.white:P.ink,true);
      if (page.kind === 'capture') {
        box(54,165,883,471,P.night,null,10);
        image(page.file,60,170,871,459);
        page.labels.forEach((label,i)=>{
          box(961,187+i*139,33,33,P.pale,null,10);
          text(String(i+1),972,194+i*139,30,23,12,P.violet,true);
          text(label,961,232+i*139,259,88,16,P.ink,true);
        });
      } else if (page.kind === 'mobile') {
        const photos=page.data;
        photos.forEach((file,i)=>{
          box(237+i*296,162,248,467,P.night,null,15);
          image(file,244+i*296,168,234,455);
        });
        text('Vue de marché',58,221,150,64,17,P.violet,true);
        text('Inférence réelle',843,221,360,38,22,P.ink,true);
        text('Les captures proviennent du client Expo Web à 390 px. Le code temporaire relie la demande au compte.',843,280,318,180,19,P.medium);
      } else if (page.kind === 'compare') {
        page.data.forEach(([k,heading,detail],i)=>{
          const x=54+i*596;
          box(x,193,568,329,i?'#EAE6FC':'#E5F6F5',null,15);
          box(x+27,221,49,4,i?P.violet:'#23AC9F');
          text(k.toUpperCase(),x+26,247,500,27,12,i?P.violet:'#116B69',true);
          text(heading,x+26,300,501,92,27,P.ink,true);
          text(detail,x+26,396,501,107,18,P.medium);
        });
      } else if (page.kind === 'metrics') {
        page.data.forEach(([value,label,detail],i)=>{
          const x=54+i*397;
          box(x,202,371,330,i===0?P.night:'#E9EDF7',null,15);
          text(value,x+23,237,322,93,42,i===0?P.mint:P.violet,true);
          text(label,x+23,337,322,64,20,i===0?P.white:P.ink,true);
          text(detail,x+23,416,322,85,17,i===0?P.soft:P.medium);
        });
      } else if (page.kind === 'steps') {
        const step=1168/page.data.length;
        page.data.forEach(([label,detail],i)=>{
          const x=54+i*step,w=step-25;
          box(x,235,w,221,P.navy,null,13);
          box(x+18,252,34,34,i%2?'#A495FE':P.mint,null,9);
          text(String(i+1),x+29,260,22,22,11,P.night,true);
          text(label,x+18,308,w-34,59,19,P.white,true);
          text(detail,x+18,381,w-34,63,15,P.soft);
          if(i<page.data.length-1)arrow(x+w+2,317,24);
        });
      } else if (page.kind === 'dag') {
        const stage = (label,x,y,w=176)=>{
          box(x,y,w,55,P.navy,'#355371',10);
          text(label,x+14,y+16,w-20,28,16,P.white,true);
        };
        stage('Collecte',58,296);arrow(241,310);
        stage('Préparation',280,296);
        arrow(468,267);arrow(468,352);
        stage('Train',510,243);stage('AutoML',510,331);
        arrow(700,274);arrow(700,352);
        stage('Quality gate',742,296);arrow(928,311);
        stage('Évaluation',972,296,226);
        text('Entrées et sorties calculées par étape · graphe issu de dvc dag',58,476,1130,64,18,P.soft);
      } else {
        page.data.forEach(([label,detail],i)=>{
          const y=180+i*101;
          box(54,y,1172,1,P.border);
          text(label,56,y+20,391,62,17,P.violet,true);
          text(detail,433,y+20,793,65,18,P.ink);
        });
      }
    }
    box(54,663,1172,1,dark?'#2C405E':P.border);
    text('FUNDFLOW AI  /  SOUTENANCE MLOPS',54,679,790,23,10,dark?P.soft:P.medium,true);
    text(String(index+1).padStart(2,'0'),1192,680,37,20,10,dark?P.soft:P.medium,true);
    return {background:dark?P.night:P.white, ops, notes:page.notes};
  });
}

export async function fillSlides(presentation, root, from, to) {
  const pages = layoutDeck();
  for (let i=from;i<Math.min(to,pages.length);i++) {
    const model=pages[i];
    const slide=i===0 && presentation.slides.items.length===1 ? presentation.slides.items[0] : presentation.slides.add();
    slide.background.fill=model.background;
    for (const [j,op] of model.ops.entries()) {
      const position={left:op.x,top:op.y,width:op.w,height:op.h};
      if (op.type==='image') {
        const bytes=await fs.readFile(root+'/'+op.file);
        slide.images.add({blob:new Uint8Array(bytes),contentType:op.file.endsWith('.jpg')?'image/jpeg':'image/png',
                          position,fit:'contain',alt:'Capture réelle du projet : '+op.file.split('/').at(-1)});
      } else {
        const shape=slide.shapes.add({name:op.type+'-'+j,geometry:op.type==='text'?'textbox':op.corner?'roundRect':'rect',
          position, fill:op.fill??'none',line:{style:'solid',fill:op.stroke??'none',width:op.stroke?1:0}});
        if(op.type==='text'){
          shape.text=op.value;
          shape.text.insets=0;
          shape.text.style={fontFamily:'Arial',fontSize:op.size+'pt',color:op.color,bold:op.bold};
        }
      }
    }
    slide.speakerNotes.text=model.notes;
  }
  return {slides:presentation.slides.items.length};
}
