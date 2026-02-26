-- Corrigir cidade dos motoristas de "Piedade" para "Piedade de Caratinga"
UPDATE drivers
SET city = 'Piedade de Caratinga'
WHERE city = 'Piedade';