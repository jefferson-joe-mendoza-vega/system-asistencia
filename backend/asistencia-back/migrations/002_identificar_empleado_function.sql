-- Migration: Validate and ensure datos_faciales table has proper structure
-- La tabla datos_faciales ya existe, solo validamos que tenga los campos correctos

-- Verificar que la tabla datos_faciales existe con los campos necesarios
ALTER TABLE public.datos_faciales
ADD COLUMN IF NOT EXISTS face_embedding VECTOR(128);

-- Crear índice si no existe
CREATE INDEX IF NOT EXISTS idx_datos_faciales_empleado_id 
  ON public.datos_faciales(empleado_id);

-- Habilitar Row Level Security
ALTER TABLE public.datos_faciales ENABLE ROW LEVEL SECURITY;

-- Política para permitir INSERT
CREATE POLICY IF NOT EXISTS "Allow insert face data" ON public.datos_faciales
  FOR INSERT
  WITH CHECK (true);

-- Política para permitir SELECT
CREATE POLICY IF NOT EXISTS "Allow read face data" ON public.datos_faciales
  FOR SELECT
  USING (true);

-- Política para permitir UPDATE
CREATE POLICY IF NOT EXISTS "Allow update face data" ON public.datos_faciales
  FOR UPDATE
  USING (true);


