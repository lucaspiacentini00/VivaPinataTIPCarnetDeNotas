# Piñata Paradise — Android

Version Android de **Piñata Paradise**. Le projet Android Studio utilise une WebView pour afficher localement l'application HTML/CSS/JavaScript, sans réécrire son interface.

## Ouvrir dans Android Studio

1. Ouvre Android Studio.
2. Choisis **Open** et sélectionne le dossier `android`.
3. Accepte la synchronisation Gradle et installe les composants SDK proposés si nécessaire.
4. Lance l'application sur un émulateur ou un appareil Android connecté.

Configuration : `minSdk 26`, `compileSdk 36`, Java 17.

## Générer l'APK

Dans Android Studio : **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

L'APK debug est créé ici :

```text
app/build/outputs/apk/debug/app-debug.apk
```

En ligne de commande, depuis le dossier `android` :

```bash
./gradlew assembleDebug
```

Sous Windows :

```bat
gradlew.bat assembleDebug
```

## Télécharger une APK compilée

Le dépôt utilise GitHub Actions pour compiler automatiquement une APK debug à chaque push sur la branche `main`.

1. Ouvre l'onglet [Actions](https://github.com/lucaspiacentini00/VivaPinataTIPCarnetDeNotas/actions).
2. Sélectionne la dernière exécution réussie de **Build Android APK**.
3. Dans **Artifacts**, télécharge `pinata-paradise-debug-apk`.

Les artifacts sont conservés pendant 14 jours. Cette APK debug sert aux tests et à l'installation personnelle ; elle n'est pas une version signée pour une publication sur Google Play.

## Installation sur Android

Copie `app-debug.apk` sur le téléphone, ouvre le fichier et autorise temporairement l'installation depuis cette source si Android le demande. Tu peux aussi installer depuis Android Studio avec le téléphone connecté en USB et le débogage USB activé.

## Architecture et données

- L'application web est embarquée dans `app/src/main/assets/www/`.
- Le rendu est effectué par Android System WebView.
- JavaScript et DOM Storage sont activés.
- Les données personnelles restent dans le stockage local du WebView sur l'appareil.
- Les images hébergées à l'extérieur peuvent nécessiter une connexion Internet.
- Le code web peut être modifié dans `assets/www` sans réécrire l'interface en composants Android natifs.

## Fichiers locaux

Le fichier `local.properties`, les caches Gradle, les dossiers `build/` et les paramètres personnels d'Android Studio sont exclus du dépôt par `.gitignore`. Ils sont recréés localement lors de l'ouverture ou de la compilation du projet.

<!-- Test de Ignored Build Step de Vercel -->
