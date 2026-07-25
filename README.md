# EduHub

Plataforma de organización y productividad para estudiantes, enfocada en técnicas de estudio activo.

## Características
- **Agenda:** Gestión de tareas y exámenes.
- **Calculadora:** Proyección de calificaciones necesarias.
- **Flashcards:** Fichas de estudio con efecto flip 3D.
- **Pomodoro:** Temporizador de enfoque.

## Esquema SQL
```sql
CREATE TABLE subjects (id SERIAL PRIMARY KEY, name VARCHAR(100), color VARCHAR(20));
CREATE TABLE tasks (id SERIAL PRIMARY KEY, subject_id INT, title VARCHAR(200), type VARCHAR(50), due_date DATE, status VARCHAR(20) DEFAULT 'pendiente', target_grade FLOAT);
CREATE TABLE flashcards (id SERIAL PRIMARY KEY, subject_id INT, question TEXT, answer TEXT, difficulty VARCHAR(20) DEFAULT 'nuevo');
```

## Despliegue en Railway
1. Conecta el repo a Railway.
2. Añade PostgreSQL.
3. Railway configurará `DATABASE_URL` automáticamente.
4. Ejecuta `npm start`.
