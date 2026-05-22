# Modelo de Insumo-Producto de Leontief

Aplicación web para calcular producción total mediante el modelo de Leontief.
Desarrollada con Flask (Python) + HTML/CSS/JS puro.

## Estructura del proyecto

```
leontief/
├── app.py                  ← Servidor Flask + lógica matricial (numpy)
├── requirements.txt
├── templates/
│   └── index.html          ← Página principal
└── static/
    ├── css/style.css       ← Estilos (diseño tipo Apple)
    └── js/main.js          ← Lógica del cliente (fetch API)
```

## Instalación y uso

```bash
# 1. Entra a la carpeta del proyecto
cd leontief

# 2. Crea un entorno virtual (recomendado)
python -m venv venv
source venv/bin/activate        # macOS/Linux
venv\Scripts\activate           # Windows

# 3. Instala dependencias
pip install -r requirements.txt

# 4. Corre el servidor
python app.py
```

Abre en tu navegador: **http://localhost:5000**

## Endpoint API

`POST /calculate`

```json
{
  "A": [[0.2, 0.1, 0.3], [0.3, 0.4, 0.1], [0.1, 0.2, 0.2]],
  "d": [100, 80, 50]
}
```

Respuesta:
```json
{
  "x": [producción total por sector],
  "x_20": [producción con demanda +20%],
  "inv": [matriz (I-A) inversa],
  "I_minus_A": [matriz I-A],
  "det": determinante,
  "multipliers": [multiplicadores por sector],
  "total": producción total,
  "total_20": producción total con +20%
}
```
