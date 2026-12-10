-- Recuperación de contraseña por enlace de un solo uso.
-- El propósito RECUPERACION_CONTRASENIA reutiliza token_acceso, pero nunca
-- puede canjearse por una sesión: solo sirve para definir una nueva clave.

ALTER TABLE token_acceso
    ALTER COLUMN proposito TYPE VARCHAR(30);

ALTER TABLE token_acceso DROP CONSTRAINT IF EXISTS ck_token_acceso_proposito;
ALTER TABLE token_acceso ADD CONSTRAINT ck_token_acceso_proposito
    CHECK (proposito IN (
        'OFERTA', 'CIERRE', 'RECORDATORIO', 'SANCION',
        'RECUPERACION_CONTRASENIA'));

-- Marca el último cambio de contraseña por recuperación. Los JWT emitidos
-- antes de este instante dejan de ser válidos.
ALTER TABLE usuario
    ADD COLUMN IF NOT EXISTS contrasenia_actualizada_en TIMESTAMP;
