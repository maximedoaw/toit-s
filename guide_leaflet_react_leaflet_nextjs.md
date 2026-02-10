
# 🚽 Smart Toilets – Guide d’implémentation Leaflet + React-Leaflet (Next.js)

Ce document te sert de **guide clair, propre et sans bullshit** pour intégrer correctement **OpenStreetMap avec Leaflet et React-Leaflet** dans une application **Next.js 14 (App Router)**.

---

## 📦 1. Installation des dépendances

```bash
npm install leaflet react-leaflet
```

---

## 🎨 2. Importation du CSS Leaflet (OBLIGATOIRE)

Dans `app/layout.tsx` ou `app/globals.css` :

```ts
import "leaflet/dist/leaflet.css";
```

👉 Sans ça : carte cassée → rage → perte de temps inutile.

---

## 🧱 3. Composant Map de base

Créer un composant : `components/Map.tsx`

```tsx
"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: "/marker-icon-2x.png",
  iconUrl: "/marker-icon.png",
  shadowUrl: "/marker-shadow.png",
});

export default function Map() {
  return (
    <MapContainer
      center={[3.848, 11.502]} // Yaoundé
      zoom={13}
      className="h-[400px] w-full rounded-xl"
    >
      <TileLayer
        attribution="© OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <Marker position={[3.848, 11.502]}>
        <Popup>Toilette test 🚽</Popup>
      </Marker>
    </MapContainer>
  );
}
```

---

## 🖼️ 4. Ajout des icônes Leaflet

Télécharger les fichiers :

- marker-icon.png
- marker-icon-2x.png
- marker-shadow.png

Puis les placer dans :

```
/public
  ├ marker-icon.png
  ├ marker-icon-2x.png
  └ marker-shadow.png
```

---

## 🔗 5. Intégration dans une page

Dans `app/page.tsx` :

```tsx
import dynamic from "next/dynamic";

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

export default function Home() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">Carte des toilettes</h1>
      <Map />
    </main>
  );
}
```

👉 Le `dynamic()` est crucial pour éviter les erreurs SSR.

---

## 🧠 6. Connexion avec la base de données

Exemple simple :

```tsx
{toilets.map((t) => (
  <Marker key={t.id} position={[t.latitude, t.longitude]}>
    <Popup>
      <b>{t.name}</b><br />
      Status : {t.status}
    </Popup>
  </Marker>
))}
```

---

# 🏗️ PLAN D’IMPLÉMENTATION – LANDING PAGE (PAGE D’ACCUEIL)

Objectif :  
👉 Présenter clairement l’application  
👉 Sans fioritures  
👉 Sans bullshit marketing  
👉 Simple, pro, efficace

---

## 🧱 Structure de la Landing Page

### 1. Hero Section (INDISPENSABLE)

**But : expliquer immédiatement ce que fait l’app**

Contenu :
- Titre clair
- Phrase d’impact
- 1 bouton d’action

Exemple :

> Gestion intelligente des toilettes publiques  
> Surveillance, maintenance et optimisation en temps réel.

Boutons :
- Accéder au Dashboard
- Voir la carte

---

### 2. Carte Aperçu (VALEUR IMMÉDIATE)

Affichage direct :
- Carte OpenStreetMap
- Toilettes visibles
- Statuts couleurs

👉 Le visiteur comprend tout en 5 secondes.

---

### 3. Fonctionnalités clés (3 max)

Cartes simples :

- 📍 Localisation en temps réel
- 🧠 Priorisation intelligente
- 🚨 Signalement citoyen

Pas plus.  
Sinon tu fatigues ton utilisateur.

---

### 4. Section Admin / Agent

Deux blocs :

**Admin**
- Vue globale
- KPI
- Carte

**Agents**
- Tournées
- Priorités
- Historique

---

### 5. Footer minimal

- Nom du projet
- Version
- Contact

---

# 🧠 UX Guidelines

- Interface claire
- Pas de scroll infini
- Zéro surcharge visuelle
- Mobile first

---

# 🗂️ Arborescence recommandée

```
app/
 ├ page.tsx            → landing page
 ├ dashboard/
 │    └ page.tsx       → dashboard admin
 ├ report/[id]/
 │    └ page.tsx       → signalement citoyen
components/
 ├ Map.tsx
 ├ Navbar.tsx
 ├ StatCard.tsx
 ├ ToiletTable.tsx
```

---

# 🏁 Conclusion

Ce setup permet :

- une intégration propre de OpenStreetMap
- une carte stable
- une UX professionnelle
- une base solide pour la suite du projet

👉 Si tu suis ce guide, ta carte marche **du premier coup**.

Et ça, crois-moi, c’est un super-pouvoir 😈
