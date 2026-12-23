-- =====================================================================
-- 002_seed_initial_data.sql
-- Real initial data only — no invented experience, certs, or results.
-- =====================================================================

-- 1. Profile (insert only if empty)
INSERT INTO public.profiles (
  name,
  designation,
  short_roles,
  intro,
  biography,
  location,
  github_url
)
SELECT
  'Anurag Sharma',
  'Aspiring AI/ML Engineer | B.Tech Artificial Intelligence Student | Software Developer',
  ARRAY[
    'Aspiring AI/ML Engineer',
    'B.Tech AI Student at MITS Gwalior',
    'Software Developer'
  ],
  'B.Tech Artificial Intelligence student at Madhav Institute of Technology & Science (MITS), Gwalior, focused on Artificial Intelligence, Machine Learning, Data Science, and full-stack software development.',
  'Editable placeholder: Update your biography, learning journey, and career direction here from the Admin Dashboard.',
  'Gwalior, India',
  'https://github.com/AnuragSharma49'
WHERE NOT EXISTS (SELECT 1 FROM public.profiles);

-- 2. Education (insert only if empty)
INSERT INTO public.education (
  institution,
  degree,
  branch,
  description
)
SELECT
  'Madhav Institute of Technology & Science (MITS), Gwalior, India',
  'B.Tech',
  'Artificial Intelligence',
  'Editable placeholder: Add relevant academic details or coursework via the Admin Dashboard.'
WHERE NOT EXISTS (SELECT 1 FROM public.education);

-- 3. Skills (insert only if empty)
INSERT INTO public.skills (name, category, display_order)
SELECT v.name, v.category, v.display_order
FROM (VALUES
  ('Python', 'Programming', 1),
  ('C++', 'Programming', 2),
  ('SQL', 'Programming', 3),
  ('NumPy', 'Data Science', 4),
  ('Pandas', 'Data Science', 5),
  ('Matplotlib', 'Data Science', 6),
  ('Seaborn', 'Data Science', 7),
  ('Scikit-learn', 'Machine Learning', 8),
  ('HTML', 'Development', 9),
  ('CSS', 'Development', 10),
  ('JavaScript', 'Development', 11),
  ('React', 'Development', 12),
  ('VS Code', 'Tools', 13),
  ('Git', 'Tools', 14),
  ('GitHub', 'Tools', 15),
  ('MySQL', 'Tools', 16)
) AS v(name, category, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.skills);

-- 4. Initial Project Placeholders (insert only if empty)
INSERT INTO public.projects (
  title,
  description,
  category,
  featured,
  is_published
)
SELECT v.title, v.description, v.category, v.featured, v.is_published
FROM (VALUES
  ('SmartBank AI', 'Intelligent Financial Risk Prediction System.', 'AI / Machine Learning', true, true),
  ('ADRS', 'Accident Detection and Emergency Response System.', 'AI / Systems', true, true),
  ('YojanaMitra', 'Government Scheme Assistance System.', 'Web / Assistance', true, true)
) AS v(title, description, category, featured, is_published)
WHERE NOT EXISTS (SELECT 1 FROM public.projects);