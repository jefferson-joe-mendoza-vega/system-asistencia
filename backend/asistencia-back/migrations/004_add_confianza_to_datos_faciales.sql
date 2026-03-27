-- Migration: Add confidence score column to datos_faciales table
-- Stores the facial recognition confidence (0-100) from face-api.js

ALTER TABLE public.datos_faciales
ADD COLUMN IF NOT EXISTS confianza FLOAT DEFAULT NULL;

-- Add comment to explain the column
COMMENT ON COLUMN public.datos_faciales.confianza IS 'Confidence score from facial detection (0-100 percentage)';
