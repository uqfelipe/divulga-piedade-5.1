INSERT INTO user_roles (user_id, role)
VALUES
  ('99b4a1a9-06f4-4caa-b1d0-5d91e9b8a8de', 'admin'),
  ('1215cdfe-86cb-4d7e-98b9-0e09cb107648', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;