🚽 Smart Public Toilets – Implementation Summary
🎯 Objectif du projet

Mettre en place une plateforme sandbox de gestion intelligente des toilettes publiques à l’échelle d’un arrondissement permettant :

Visualisation cartographique (OpenStreetMap)

Signalement citoyen

Gestion des interventions

Priorisation intelligente (IA heuristique)

Supervision administrative

Le projet est considéré abouti (MVP) lorsque :

Tous les acteurs peuvent accomplir leurs actions principales

Les flux de données fonctionnent sans erreur

Le scoring priorise réellement les urgences

La plateforme est stable en environnement sandbox

Aucun bug bloquant n’empêche l’utilisation normale

👥 Acteurs du système
1️⃣ Citoyen (Public)
Rôle

Utilisateur final des toilettes publiques.

Actions réalisables

Scanner un QR code associé à une toilette

Accéder à la page /report/[toiletId]

Sélectionner un type d’incident :

Sale

Bouché

Pas d’eau

Cassé

Soumettre le signalement

Recevoir confirmation

Contraintes

Pas d’authentification requise

Pas d’accès au dashboard

Pas de modification de données sensibles

2️⃣ Agent de maintenance
Rôle

Intervient physiquement pour réparer / nettoyer les installations.

Actions réalisables

Se connecter

Accéder à son dashboard

Voir la liste priorisée des toilettes

Visualiser la carte avec statuts

Démarrer une intervention

Changer le statut :

Propre

En maintenance

Hors service

Ajouter une note d’intervention

Valider l’intervention

3️⃣ Administrateur (Gestionnaire / Mairie)
Rôle

Supervision globale du parc de toilettes.

Actions réalisables

CRUD Toilettes

Ajouter

Modifier

Supprimer

Assigner des agents

Consulter les signalements

Visualiser statistiques globales

Analyser les performances

Paramétrer les pondérations du scoring IA

Accéder à l’historique complet

🚀 Onboarding des acteurs clés
🔹 Onboarding Administrateur
Étapes

Création du compte admin

Ajout des toilettes :

Nom

Latitude

Longitude

Arrondissement

Statut initial

Génération des QR codes

Création des comptes agents

Configuration des paramètres IA (pondérations)

Vérifications

Toutes les toilettes apparaissent sur la carte

Les coordonnées sont correctes

Les agents ont accès à leur dashboard

Les QR codes redirigent correctement

🔹 Onboarding Agent
Étapes

Connexion à la plateforme

Présentation rapide du dashboard

Explication du système de priorité

Simulation d’une intervention test

Vérifications

L’agent voit uniquement les données autorisées

Il peut modifier un statut

L’intervention est bien enregistrée en base

Le dashboard se met à jour correctement

📊 Dashboards
🧠 Dashboard Administrateur
1. Vue globale

Nombre total de toilettes

Nombre en panne

Nombre en maintenance

Nombre propres

Score global de risque

2. Carte interactive

OpenStreetMap

Marqueurs colorés selon statut

Filtres dynamiques

3. Analytics

Temps moyen de résolution

Toilettes les plus signalées

Nombre de signalements par période

Taux d’indisponibilité

4. Gestion utilisateurs

Liste des agents

Activation / désactivation

Rôles

🛠 Dashboard Agent
1. Liste priorisée

Toilettes classées par score IA

Indication niveau urgence

2. Carte tournée

Visualisation des toilettes urgentes

Itinéraire optimisable (optionnel futur)

3. Historique personnel

Interventions réalisées

Dates

Notes

🧠 Logique IA (MVP heuristique)

Objectif : prioriser intelligemment les interventions.

Variables utilisées

Nombre de signalements

Récence des signalements

Gravité

Statut actuel

Exemple de formule
score = 
(nb_signalements * 3) +
(recence_en_heures * 2) +
(gravite * 5)


Plus le score est élevé → plus la toilette est prioritaire.

Cette logique doit :

Se recalculer automatiquement

Être visible dans le dashboard

Influencer l’ordre des interventions

🔄 Flux fonctionnel principal

Citoyen signale un problème

Un Report est créé en base

Le score IA est recalculé

La toilette monte dans la liste priorisée

L’agent intervient

Le statut est mis à jour

L’intervention est enregistrée

Les statistiques sont mises à jour

✅ Vérifications critiques
🔧 Vérifications techniques

Aucune erreur SSR avec Leaflet

API sécurisées par rôle

Prisma migrations synchronisées

Variables d’environnement protégées

Map fonctionnelle en production

Données cohérentes en base

🔁 Vérifications fonctionnelles

Un signalement crée bien un Report

Le statut change en base et sur la carte

Le scoring se met à jour automatiquement

Les dashboards reflètent l’état réel

Les rôles limitent correctement les accès

🎨 Vérifications UX

Responsive mobile

Temps de chargement acceptable

Messages d’erreur clairs

Navigation intuitive

Carte fluide