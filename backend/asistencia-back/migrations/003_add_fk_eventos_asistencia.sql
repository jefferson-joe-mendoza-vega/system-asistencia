-- Migration: Clean orphaned records and add foreign key constraint with CASCADE delete
-- This removes all attendance records without valid employees, then ensures future deletes cascade

-- Step 1: Remove orphaned attendance records (eventos_asistencia without valid empleado_id)
DELETE FROM public.eventos_asistencia
WHERE empleado_id NOT IN (SELECT id FROM public.empleados);

-- Step 2: Drop the existing constraint if it exists
ALTER TABLE public.eventos_asistencia
DROP CONSTRAINT IF EXISTS eventos_asistencia_empleado_id_fkey;

-- Step 3: Drop the existing index if it exists
DROP INDEX IF EXISTS public.idx_eventos_empleado;

-- Step 4: Add the foreign key constraint with ON DELETE CASCADE
ALTER TABLE public.eventos_asistencia
ADD CONSTRAINT eventos_asistencia_empleado_id_fkey 
FOREIGN KEY (empleado_id) 
REFERENCES public.empleados(id) 
ON DELETE CASCADE;

-- Step 5: Recreate the index
CREATE INDEX IF NOT EXISTS idx_eventos_empleado ON public.eventos_asistencia(empleado_id);
