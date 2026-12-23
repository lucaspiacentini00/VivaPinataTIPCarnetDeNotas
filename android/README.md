# Piñata Paradise — Android

Version Android de **Piñata Paradise**, construida con un contenedor Android WebView que carga localmente la misma aplicación HTML/CSS/JavaScript. La interfaz y las funciones parten del proyecto web v13.

## Ouvrir dans Android Studio

1. Décompresse ce dossier.
2. Ouvre Android Studio.
3. Choisis **Open** et sélectionne le dossier `PiñataParadise-Android`.
4. Accepte la synchronisation Gradle et installe les composants SDK proposés si nécessaire.
5. Lance l'application sur un émulateur ou un appareil Android connecté.

Configuration : `minSdk 26`, `compileSdk 36`, Java 17.

## Générer l'APK

Dans Android Studio : **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

L'APK debug sera créé ici :

```text
app/build/outputs/apk/debug/app-debug.apk
```

En ligne de commande, depuis ce dossier, après installation de Gradle et du SDK Android :

```bash
gradle assembleDebug
```

## Installation sur un Pixel

Copie `app-debug.apk` sur le téléphone, ouvre le fichier et autorise temporairement l'installation depuis cette source si Android le demande. Tu peux aussi installer depuis Android Studio avec le téléphone connecté en USB et le débogage USB activé.

## Architecture et données

- L'application web est embarquée dans `app/src/main/assets/www/`.
- Le rendu est effectué par Android System WebView.
- JavaScript et DOM Storage sont activés.
- Les données personnelles restent dans le stockage local du WebView sur l'appareil.
- Les images hébergées à l'extérieur peuvent nécessiter une connexion Internet.
- Le code web peut être modifié dans `assets/www` sans réécrire l'interface en composants Android natifs.

## Note de compilation

Le projet source Android Studio est fourni. L'environnement de génération utilisé pour préparer ce paquet ne contient pas Android SDK ni Gradle ; l'APK doit donc être généré par Android Studio ou par un environnement Android configuré.
