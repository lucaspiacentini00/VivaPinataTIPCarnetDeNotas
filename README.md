 <div align="center">

# 🌸 Piñata Paradise 🌱

### Ton carnet de jardin pour *Viva Piñata: Trouble in Paradise*

Une petite oasis pour suivre tes découvertes, organiser ton jardin et garder une trace de ta progression — sur ordinateur comme sur mobile.

<br>

![Application web progressive](https://img.shields.io/badge/PWA-installable-3f7654?style=for-the-badge)
![Application Android](https://img.shields.io/badge/Android-disponible-3f7654?style=for-the-badge)
![Sans backend](https://img.shields.io/badge/backend-aucun-6f8b55?style=for-the-badge)
![Stockage local](https://img.shields.io/badge/données-locales-c69b45?style=for-the-badge)
![Langue](https://img.shields.io/badge/interface-français-527b9a?style=for-the-badge)

</div>

---

## 🍃 À propos

**Piñata Paradise** est une application non officielle conçue comme un compagnon personnel pour *Viva Piñata: Trouble in Paradise*.

Disponible sous forme de site web progressif (PWA) et d'application Android, elle rassemble dans un seul endroit les outils utiles pour suivre les piñatas rencontrées, gérer les habitantes de ton jardin et consulter quelques informations pratiques.

L'interface est entièrement en français et s'adapte aux écrans de PC, tablettes et téléphones.

> 🌱 **Un jardin à ton image :** pas de compte, pas de serveur et pas de base de données distante. Ta progression reste enregistrée localement sur ton appareil.

## ✨ Fonctionnalités

| Espace | Ce que tu peux y faire |
| --- | --- |
| 🏡 **Accueil** | Consulter tes statistiques : piñatas découvertes, résidentes, visiteuses et progression générale. |
| 📚 **Piñathèque** | Parcourir les 88 espèces standard de *Trouble in Paradise*, rechercher et filtrer les piñatas, consulter leur statut et ouvrir leurs fiches. Les espèces non découvertes restent visibles sous forme de silhouettes. |
| 🌳 **Mon Jardin** | Ajouter les espèces découvertes comme résidentes ou visiteuses, ajuster leur quantité et gérer les informations de famille et de maison pour les résidentes. Une visiteuse peut être promue au rang de résidente. |
| 🧪 **Engrais** | Retrouver un guide des couleurs d'engrais et de leur utilisation sur les plantes, légumes et arbres. |
| 📝 **Bloc-Notes** | Écrire des notes personnelles, enregistrées automatiquement. |
| 💾 **Import / Export** | Exporter ta sauvegarde au format JSON ou importer une sauvegarde existante. |

## 📱 Version web — Installation PWA

Piñata Paradise peut être utilisée comme un site web classique ou installée comme une application grâce à sa prise en charge PWA.

1. Ouvre [le site vercel.app](https://vivapinataassistant.vercel.app/) dans un navigateur compatible.
2. Sur mobile, utilise l'option **Installer l'application** ou **Ajouter à l'écran d'accueil** lorsqu'elle est proposée.
3. Sur ordinateur, utilise l'icône d'installation affichée dans la barre d'adresse du navigateur, si disponible (Google Chrome par exemple).

L'interface et les données enregistrées localement restent accessibles hors ligne après le premier chargement et la mise en cache des ressources.

**Les illustrations chargées depuis des sites externes peuvent toutefois nécessiter une connexion Internet.**

## 🤖 Version Android

Piñata Paradise est également disponible sous forme d'application Android !

L'application est développée dans Android Studio et utilise une **WebView** pour afficher l'interface web existante. Elle intègre les ressources de l'application afin de permettre son utilisation hors ligne, sans dépendre de la disponibilité du site web.

- **Projet Android Studio :** [`android/`](./android/)
- **Télécharger l'APK :** ouvre l’onglet [Actions](https://github.com/lucaspiacentini00/VivaPinataTIPCarnetDeNotas/actions), sélectionne la dernière exécution réussie de « Build Android APK », puis télécharge l’artifact `pinata-paradise-debug-apk` dans la section Artifacts. L’artifact est conservé pendant 14 jours.
- **Configuration minimale :** Android 8.0 (API 26).

Pour installer l'application, télécharge le fichier APK sur ton appareil Android, ouvre-le et autorise l'installation depuis cette source si nécessaire.

La version web reste indépendante de l'application Android et continue d'être déployée séparément.

## 🗂️ Structure du projet

Le dépôt contient les deux versions de Piñata Paradise : la version web à la racine et le projet Android dans son propre dossier.

```text
VivaPinataTIPCarnetDeNotas/
├── assets/
│   ├── garden-hero.webp
│   ├── icon-192.png
│   ├── icon-512.png
│   └── icon.svg
├── app.js
├── data.js
├── index.html
├── manifest.webmanifest
├── styles.css
├── sw.js
├── vercel.json
├── README.md
│
└── android/
    ├── app/
    │   └── src/
    │       └── main/
    │           ├── assets/
    │           │   └── www/       # Ressources web intégrées
    │           ├── java/          # Code Android
    │           ├── res/           # Ressources et icônes
    │           └── AndroidManifest.xml
    ├── gradlew / gradlew.bat
    ├── gradle/
    ├── build.gradle.kts
    ├── settings.gradle.kts
    ├── gradle.properties
    ├── .gitignore
    └── README.md
```

Le workflow [`build-android.yml`](./.github/workflows/build-android.yml) compile automatiquement l’APK debug à chaque push sur `main` et peut aussi être lancé manuellement depuis GitHub Actions.

Les fichiers générés automatiquement par Android Studio, comme `build/` et `.gradle/`, ne sont pas inclus dans le dépôt.

## 💾 Sauvegarde et données personnelles

La progression, le jardin et les notes sont stockés localement dans le **localStorage** du navigateur ou dans le stockage associé à l'application.

- Les données ne sont pas envoyées à un serveur par l'application.
- Elles sont propres au navigateur et à l'appareil utilisés.
- Effacer les données du site ou le stockage de l'application peut supprimer ta progression.
- Pense à utiliser régulièrement **Exporter mes données** pour conserver une sauvegarde JSON.
- Pour retrouver ta progression sur un autre appareil, exporte le fichier JSON puis importe-le depuis cet autre appareil.

## 📖 Sources et références

Les informations du guide s'appuient notamment sur des ressources communautaires consacrées au jeu :

- [Liste des espèces de *Trouble in Paradise* — PinataIsland.info](https://pinataisland.info/viva/List_of_Viva_Pi%C3%B1ata%3A_Trouble_in_Paradise_species)
- [Guide des exigences des piñatas — PinataIsland.info (PDF)](https://pinataisland.info/viva/images/8/82/VivaPinataTIP.pdf)
- [Guide français des piñatas — Jeuxvideo.com](https://www.jeuxvideo.com/wikis-soluce-astuces/liste-des-pinatas/227887)
- [Guide des engrais — PinataIsland.info](https://pinataisland.info/viva/Fertilizer)
- [Guide des plantes — PinataIsland.info (PDF)](https://pinataisland.info/viva/images/8/81/VPTIP-Plants.pdf)

Les guides communautaires peuvent présenter des différences ou des erreurs. Certaines conditions de piñatas restent à recouper directement avec le jeu : les fiches ne doivent donc pas être considérées comme une encyclopédie officielle ou exhaustive.

## 🎨 Crédits et propriété intellectuelle

Piñata Paradise est un **projet de fan non officiel**. *Viva Piñata*, *Trouble in Paradise*, les piñatas, leurs noms et les éléments visuels associés sont la propriété de leurs ayants droit, notamment Rare et Microsoft.

Ce projet n'est ni affilié à, ni sponsorisé par, ni approuvé par Rare ou Microsoft. Les références et illustrations provenant de ressources tierces restent soumises aux droits de leurs propriétaires respectifs.

---

<div align="center">

Fait par & pour les amoureux de *Viva Piñata*.

**Bon jardinage !** 🌱

</div>

a
b
a

a

a
