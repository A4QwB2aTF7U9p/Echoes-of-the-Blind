# Echoes of the Blind

Un juego de aventura basado en la **Audioaccesibilidad Inclusiva**, diseñado para ser jugado utilizando principalmente el sonido espacial (Web Audio API) y la ecolocalización.

## Características Técnicas
- **Motor de Audio:** Web Audio API con `PannerNode` (HRTF) para posicionamiento 3D realista.
- **Accesibilidad:** Soporte TTS (SpeechSynthesis), feedback táctil, diseño de alto contraste.
- **Frontend:** SPA Vanilla JS con Tailwind CSS.
- **Backend:** Node.js (Express) + PostgreSQL (con soporte SSL).

## Esquema SQL
```sql
CREATE TABLE scores (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50),
  score INT,
  steps INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE profiles (
  user_id VARCHAR(100) PRIMARY KEY,
  high_contrast BOOLEAN,
  screen_reader_mode BOOLEAN,
  master_volume FLOAT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Despliegue en Railway
1. Conecta este repositorio a [Railway](https://railway.app/).
2. Añade una base de datos PostgreSQL.
3. Railway configurará automáticamente `DATABASE_URL`.
4. El servidor se iniciará automáticamente usando el script `start`.

## Modelo de Negocio (Freemium)
- **Gratis:** Juego base, laberintos generados, tabla de clasificación.
- **Premium ($4.99):** Niveles sin fin, skins sonoros, sin límites de ecolocalización.
- **Proyección:** Con 10,000 usuarios activos mensuales y un 5% de conversión, ingresos estimados de $2,495 USD/mes.
