CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE clientes (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100),
    industria VARCHAR(50),
    contacto VARCHAR(100)
);

CREATE TABLE actividades_maestras (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150),
    descripcion TEXT
);

CREATE TABLE tareas_maestras (
    id SERIAL PRIMARY KEY,
    actividad_maestra_id INTEGER REFERENCES actividades_maestras(id) ON DELETE CASCADE,
    descripcion TEXT,
    prioridad VARCHAR(20)
);

CREATE TABLE activos (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES clientes(id) ON DELETE CASCADE,
    nombre VARCHAR(100),
    ubicacion GEOGRAPHY(POINT, 4326),
    ultima_fecha_manto DATE,
    frecuencia_dias INTEGER,
    asignacion_actividad_id INTEGER REFERENCES actividades_maestras(id) ON DELETE SET NULL
);

CREATE TABLE tareas_checklist (
    id SERIAL PRIMARY KEY,
    activo_id INTEGER REFERENCES activos(id) ON DELETE CASCADE,
    descripcion TEXT,
    completada BOOLEAN DEFAULT FALSE,
    prioridad VARCHAR(20)
);

-- Insertar clientes iniciales
INSERT INTO clientes (nombre, industria, contacto) VALUES 
('Empresa Alimentos SA', 'Alimentos', 'contacto@alimentos.com'),
('Logística Global', 'Logística', 'ops@logistica.com');

-- Insertar Plantilla Maestra inicial
INSERT INTO actividades_maestras (nombre, descripcion) VALUES 
('Mantenimiento Preventivo Nivel 1', 'Revisión mensual de desgaste visual');

-- Insertar Tareas a la Plantilla Maestra
INSERT INTO tareas_maestras (actividad_maestra_id, descripcion, prioridad) VALUES 
(1, 'Inspección de fugas de aceite', 'Alta'),
(1, 'Revisión de rodamientos motor', 'Media'),
(1, 'Limpieza profunda de disipador', 'Baja');

-- Insertar activo base sin vinculación aún de template clonado de Checklist,
-- pero que denotamos ya tiene "Mantenimiento Preventivo Nivel 1" (id 1) asignado lógicamente.
INSERT INTO activos (cliente_id, nombre, ubicacion, ultima_fecha_manto, frecuencia_dias, asignacion_actividad_id) VALUES 
(1, 'Compresor Tornillo 01', ST_GeomFromText('POINT(-90.50 14.63)', 4326), CURRENT_DATE - INTERVAL '100 days', 90, 1),
(2, 'Generador Eléctrico', ST_GeomFromText('POINT(-90.51 14.64)', 4326), CURRENT_DATE - INTERVAL '10 days', 30, NULL);

-- En initdb simulamos que clonamos las tareas por backend para el Activo 1.
INSERT INTO tareas_checklist (activo_id, descripcion, completada, prioridad) VALUES 
(1, 'Inspección de fugas de aceite', FALSE, 'Alta'),
(1, 'Revisión de rodamientos motor', TRUE, 'Media'),
(1, 'Limpieza profunda de disipador', FALSE, 'Baja');
