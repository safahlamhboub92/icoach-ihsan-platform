-- i Coach | Ihsan Coach — Per-role configurable forensic watermark toggle
ALTER TABLE public.role_permissions
  ADD COLUMN IF NOT EXISTS show_watermark boolean NOT NULL DEFAULT true;

UPDATE public.role_permissions
  SET show_watermark = CASE WHEN role IN ('admin', 'trainer') THEN false ELSE true END;
