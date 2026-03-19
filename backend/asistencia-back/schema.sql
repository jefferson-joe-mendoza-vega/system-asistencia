-- schema.sql — Esquema inicial de la base de datos D1
-- Ejecutar con: npm run db:migrate  (local)
--               npm run db:migrate:remote  (producción)

CREATE TABLE IF NOT EXISTS empleados (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre        TEXT    NOT NULL,
  apellido      TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE,
  cargo         TEXT,
  departamento  TEXT,
  activo        INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS asistencia (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  empleado_id   INTEGER NOT NULL REFERENCES empleados(id) ON DELETE CASCADE,
  fecha         TEXT    NOT NULL,  -- YYYY-MM-DD
  hora_entrada  TEXT,              -- HH:MM:SS
  hora_salida   TEXT,
  estado        TEXT    NOT NULL DEFAULT 'presente'
                        CHECK(estado IN ('presente','tarde','ausente','justificado')),
  nota          TEXT,
  lat_entrada   REAL,
  lng_entrada   REAL,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE(empleado_id, fecha)
);

CREATE TABLE IF NOT EXISTS horarios (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  empleado_id   INTEGER NOT NULL REFERENCES empleados(id) ON DELETE CASCADE,
  dia_semana    TEXT    NOT NULL
                        CHECK(dia_semana IN ('lunes','martes','miercoles','jueves','viernes','sabado','domingo')),
  hora_inicio   TEXT    NOT NULL,  -- HH:MM
  hora_fin      TEXT    NOT NULL,
  activo        INTEGER NOT NULL DEFAULT 1
);

-- Tabla para registrar eventos de entrada/salida con biometría facial (PostgreSQL - Supabase)
-- POSTGRES VERSION:
-- CREATE TABLE IF NOT EXISTS eventos_asistencia (
--   id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
--   empleado_id     UUID            NOT NULL REFERENCES empleados(id) ON DELETE CASCADE,
--   tipo_evento     VARCHAR(20)     NOT NULL CHECK(tipo_evento IN ('entrada','salida')),
--   fecha_hora      TIMESTAMP       NOT NULL DEFAULT now(),
--   confianza       FLOAT,          -- Confianza del reconocimiento facial 0-1
--   dispositivo_id  VARCHAR(255),
--   ip_publica      VARCHAR(45),
--   latitud         FLOAT,
--   longitud        FLOAT,
--   precision_gps   FLOAT,
--   creado_en       TIMESTAMP       NOT NULL DEFAULT now()
-- );
-- CREATE INDEX IF NOT EXISTS idx_eventos_empleado ON eventos_asistencia(empleado_id);
-- CREATE INDEX IF NOT EXISTS idx_eventos_fecha_hora ON eventos_asistencia(fecha_hora);

-- Índices para queries frecuentes
CREATE INDEX IF NOT EXISTS idx_asistencia_empleado ON asistencia(empleado_id);
CREATE INDEX IF NOT EXISTS idx_asistencia_fecha    ON asistencia(fecha);
CREATE INDEX IF NOT EXISTS idx_horarios_empleado   ON horarios(empleado_id);
