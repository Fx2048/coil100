# Nueva interfaz COIL-100 Lab

Actualizaré la interfaz existente para reflejar el notebook más reciente, manteniendo el clasificador y la cámara actuales.

## Alcance
- Rediseñar la navegación, el resumen y las páginas de análisis con una presentación de laboratorio visual, legible y adaptable a móvil.
- Reemplazar las cifras anteriores por las mediciones del notebook: particiones A/B, MobileNetV2 a 64/128 px, CPU/GPU, memoria, paralelización y lotes 1/8/16/32.
- Incorporar el resumen del hardware y actualizar la matriz de confusión de 64 px según el reporte nuevo.
- Conservar galería, navegación y clasificador ONNX con cámara; revisar títulos y metadatos de cada página.
- Añadir pruebas para las cifras nuevas y validar las vistas principales.

## Detalles técnicos
- Mantener `src/lib/experiment.ts` como fuente única de métricas y aprovechar las rutas actuales, sin agregar dependencias ni tocar el flujo de inferencia.
- Crear pruebas de regresión para los valores actualizados del notebook y la matriz de confusión.
