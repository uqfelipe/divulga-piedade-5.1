INSERT INTO user_roles (user_id, role)
VALUES ('c400f2b4-6d61-4d17-be33-601788336c59', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;