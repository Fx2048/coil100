# Coil100

Deseo realizar una página web completa para mi experimento del notebook de Kaggle sobre el dataset COIL-100:
1. Dashboard visual interactivo:
- Resumen del experimento y comparación entre el enfoque clásico (Random Forest con HOG y LBP) vs Deep Learning (MobileNetV2 en CPU y GPU, tanto en 64x64 como en 128x128).
- Tablas y gráficos de métricas clave: Accuracy, F1-Score, Latencia promedio (ms), Throughput (imágenes/seg) y Memoria RAM/VRAM consumida.
- Análisis de paralelización y Speedup en extracción de características (comparativa 1, 2 y 4 núcleos, tiempos y eficiencia).
- Matrices de confusión interactivas con explicación del caso del pimiento (obj063) y la fresa (obj075) resueltos por la CNN.
- Galería visual con el mapa de los 100 objetos del dataset COIL-100 y detalle de las 5 clases seleccionadas (obj043, obj063, obj068, obj074, obj075).

2. Clasificador interactivo en vivo:
- Módulo de prueba donde el usuario pueda cargar cualquier imagen o seleccionar ejemplos predeterminados de las clases del experimento.
- Inferencia directa en el navegador con el modelo cnn_mobilenet.onnx adjunto (usando onnxruntime-web), mostrando probabilidades por clase, predicción final y tiempo de respuesta en milisegundos.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://coil100.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c10c03ff-aa1f-41e1-bb46-c9196b74d47d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
