# Paseando

Aplicación para administrar paseadores, mascotas y citas, junto con una página de reservas.

## Requisitos

- Python 3.10 o superior
- pip

## Iniciar

Desde la carpeta del proyecto, instala las dependencias y levanta la API:

```bash
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Abre `http://127.0.0.1:8000/` para administrar paseadores, mascotas y citas. La página pública está en `http://127.0.0.1:8000/paseando/`.

La base de datos `paseadores.db` se crea localmente al iniciar la aplicación y no se incluye en Git.

## Estructura

- `main.py`: rutas de la API y páginas.
- `controlador.py`: validación y lógica de operaciones.
- `modelo.py`: acceso a SQLite.
- `vista/`: panel de administración.
- `paseando/`: sitio público con sus archivos CSS, JavaScript y logo SVG.
