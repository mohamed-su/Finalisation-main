-- Ajouter la colonne rapporteur_signature_image si elle n'existe pas
ALTER TABLE protocol_evaluations 
ADD COLUMN IF NOT EXISTS rapporteur_signature_image TEXT;

-- Vérification
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'protocol_evaluations' 
AND column_name = 'rapporteur_signature_image';
