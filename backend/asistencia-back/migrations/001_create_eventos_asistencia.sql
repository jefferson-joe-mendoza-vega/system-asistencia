-- Migration: Create eventos_asistencia table for facial recognition attendance
-- This table stores biometric attendance events (entry/exit) with facial recognition data

CREATE TABLE IF NOT EXISTS public.eventos_asistencia (
  id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  empleado_id     TEXT            NOT NULL,  -- ID del empleado (puede ser UUID o string temporal)
  tipo_evento     VARCHAR(20)     NOT NULL DEFAULT 'entrada'
                                  CHECK(tipo_evento IN ('entrada','salida')),
  fecha_hora      TIMESTAMP       NOT NULL DEFAULT now(),
  confianza       FLOAT,          -- Confianza del reconocimiento facial 0-1
  dispositivo_id  VARCHAR(255),   -- ID único del dispositivo
  ip_publica      VARCHAR(45),    -- Dirección IP pública del usuario
  latitud         FLOAT,          -- Coordenada GPS (opcional)
  longitud        FLOAT,          -- Coordenada GPS (opcional)
  precision_gps   FLOAT,          -- Precisión del GPS (opcional)
  creado_en       TIMESTAMP       NOT NULL DEFAULT now()
);

-- Crear índices para optimizar queries
CREATE INDEX IF NOT EXISTS idx_eventos_empleado ON public.eventos_asistencia(empleado_id);
CREATE INDEX IF NOT EXISTS idx_eventos_fecha_hora ON public.eventos_asistencia(fecha_hora);
CREATE INDEX IF NOT EXISTS idx_eventos_dispositivo ON public.eventos_asistencia(dispositivo_id);

-- Habilitar Row Level Security (opcional, pero recomendado)
ALTER TABLE public.eventos_asistencia ENABLE ROW LEVEL SECURITY;

-- Política para permitir INSERT desde la aplicación
CREATE POLICY "Allow insert from app" ON public.eventos_asistencia
  FOR INSERT 
  WITH CHECK (true);

-- Política para permitir SELECT a empleados propios
CREATE POLICY "Allow read own eventos" ON public.eventos_asistencia
  FOR SELECT 
  USING (true);  -- Permitir lectura completa por ahora
