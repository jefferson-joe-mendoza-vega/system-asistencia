-- Migration: Create RPC function to search employees by facial embedding using pgvector
-- This function uses pgvector's cosine similarity operator (<=>)
-- Much faster than calculating similarity in JavaScript

-- Create function: buscar_empleado_similar
CREATE OR REPLACE FUNCTION public.buscar_empleado_similar(p_embedding vector(128))
RETURNS TABLE (
  empleado_id UUID,
  nombre TEXT,
  similitud FLOAT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    df.empleado_id,
    e.nombre::text,
    -- pgvector operator <=> calculates cosine similarity (0-1, higher = more similar)
    (1 - (df.face_embedding <=> p_embedding)) AS similitud
  FROM public.datos_faciales df
  INNER JOIN public.empleados e ON df.empleado_id = e.id
  WHERE df.face_embedding IS NOT NULL
  ORDER BY df.face_embedding <=> p_embedding  -- Order by distance (closest first)
  LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- Add comment
COMMENT ON FUNCTION public.buscar_empleado_similar(vector) IS 
'Searches for the most similar employee by facial embedding using pgvector cosine similarity. Returns empleado_id, nombre, and similarity score (0-1).';
