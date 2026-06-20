-- Crea una base de datos POR servicio dentro del mismo Postgres.
-- Cada microservicio solo conoce y usa la suya (database-per-service).
CREATE DATABASE auth_db;
CREATE DATABASE projects_db;
CREATE DATABASE tasks_db;
