# HSPANEL

HSPANEL es una aplicación Android independiente con una interfaz de estilo gaming en negro y rojo.

## Funciones actuales
- Panel con controles visuales: Auto Headshot, Aimlock, Target Tracking y Panel Visible.
- Conserva la selección de cada interruptor en el dispositivo.
- Permite minimizar el panel y volver a abrirlo desde el botón «HS».
- Interfaz diseñada para Android.

## Uso responsable y límites
Los interruptores son elementos visuales de demostración. HSPANEL no se conecta a Free Fire ni a otros juegos, no automatiza la puntería o los disparos, no modifica memoria, no inyecta código y no intenta evadir sistemas antitrampas. La app no ofrece ventajas dentro del juego.

HSPANEL es un proyecto independiente y no está afiliado, patrocinado ni aprobado por Garena. Free Fire es una marca de sus respectivos titulares.

## Tecnología
- Kotlin
- Jetpack Compose
- Android Gradle Plugin
- GitHub Actions para compilar APK de depuración y AAB de lanzamiento

## Compilar y probar
El workflow **Android build** se ejecuta automáticamente al subir cambios a `main`, al abrir un pull request hacia `main` o manualmente desde la pestaña **Actions**.

El APK debug sirve para instalar y probar la interfaz. El AAB release que genera actualmente el workflow no está firmado para publicación. Antes de subirlo a Google Play habrá que configurar de forma segura la firma de lanzamiento y revisar los requisitos vigentes de Play Console.

## Privacidad
La versión actual no necesita conexión a Internet ni solicita permisos especiales. Los estados de los controles se guardan localmente en las preferencias de la aplicación.
