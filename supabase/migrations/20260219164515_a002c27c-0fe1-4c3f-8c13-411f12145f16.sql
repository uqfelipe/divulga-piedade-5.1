-- Aprovar todos os comércios existentes
UPDATE business_profiles SET aprovado = true WHERE aprovado = false;