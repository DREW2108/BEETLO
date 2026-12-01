# BEETLO — Build Your Strength

Aplicación de seguimiento de entrenamiento físico optimizada para teléfonos móviles (**Android** e **iOS**) con modo offline, temas personalizables y mascota de evolución (escarabajo rinoceronte).

## Descargar e instalar en tu teléfono

### Opción 1: Descargar APK (Android)
1. Entra a la sección **[Releases](https://github.com/DREW2108/BEETLO/releases/latest)** de este repositorio.
2. Descarga el archivo `BEETLO.apk`.
3. Ábrelo en tu teléfono Android y permite la instalación si el sistema lo solicita.

### Opción 2: Instalar como App Web (Android & iPhone)
1. Abre la URL de **GitHub Pages** del repositorio desde Chrome (Android) o Safari (iPhone).
2. En **Android**, pulsa **Instalar app** (o menú `⋮` → *Instalar aplicación*).
3. En **iPhone**, pulsa **Compartir** → *Agregar a inicio*.

## Desarrollo local

```bash
npm install
npm run cap:sync
```

Para compilar localmente un APK con Android Studio / SDK instalado:

```bash
cd android
./gradlew assembleDebug
```
