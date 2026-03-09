-- Create a new Admin user
-- Password will be: YangaAdmin2026!

-- 1. Insert into auth.users (Internal Supabase Auth)
-- Password 'YangaAdmin2026!' hashed with bcrypt (standard cost 10)
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, confirmation_token)
VALUES (
    '00000000-0000-0000-0000-000000000001', 
    'admin@yangafans.com', 
    crypt('YangaAdmin2026!', gen_salt('bf')), 
    now(), 
    '{"provider":"email","providers":["email"]}', 
    '{"display_name":"Yanga Admin"}', 
    now(), 
    now(), 
    'authenticated',
    ''
) ON CONFLICT (email) DO NOTHING;

-- 2. Ensure Profile exists
INSERT INTO public.profiles (id, username, display_name, is_creator)
VALUES (
    '00000000-0000-0000-0000-000000000001', 
    'admin', 
    'Yanga Admin', 
    true
) ON CONFLICT (id) DO NOTHING;

-- 3. Assign Admin Role
INSERT INTO public.user_roles (user_id, role)
VALUES (
    '00000000-0000-0000-0000-000000000001', 
    'admin'
) ON CONFLICT (user_id, role) DO NOTHING;
