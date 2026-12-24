// Initial editable data (no invented internships, certifications, achievements, or results).
// Once Supabase is connected, live database data replaces this.

export const DEFAULT_PROFILE = {
  name: 'Anurag Sharma',
  hero_badge: 'B.Tech Artificial Intelligence · MITS Gwalior',
  designation: 'Aspiring AI/ML Engineer | B.Tech Artificial Intelligence Student | Software Developer',
  shortRoles: [
    'Aspiring AI/ML Engineer',
    'B.Tech AI Student at MITS Gwalior',
    'Software Developer',
  ],
  intro:
    'B.Tech Artificial Intelligence student at Madhav Institute of Technology & Science (MITS), Gwalior, focused on Artificial Intelligence, Machine Learning, Data Science, and full-stack software development.',
  biography:
    'Editable placeholder: Update your biography, learning journey, and career direction here from the Admin Dashboard once connected.',
  location: 'Gwalior, India',
  profile_image_path: '', // Upload via Admin Dashboard
  resume_path: '',        // Upload via Admin Dashboard
  email: '',              // Editable placeholder (set via Admin Dashboard)
  github_url: 'https://github.com/AnuragSharma49',
  linkedin_url: '',       // Editable placeholder (set via Admin Dashboard)
  instagram_url: '',      // Editable placeholder (set via Admin Dashboard)
  x_url: '',              // Editable placeholder (set via Admin Dashboard)
};

export const TECHNICAL_INTERESTS = [
  'Artificial Intelligence',
  'Machine Learning',
  'Data Science',
  'Python Programming',
  'C++',
  'SQL',
  'Data Structures and Algorithms',
  'Full-Stack Development',
];

export const DEFAULT_SKILLS = [
  { id: 's1', name: 'Python', category: 'Programming', display_order: 1 },
  { id: 's2', name: 'C++', category: 'Programming', display_order: 2 },
  { id: 's3', name: 'SQL', category: 'Programming', display_order: 3 },
  { id: 's4', name: 'NumPy', category: 'Data Science', display_order: 4 },
  { id: 's5', name: 'Pandas', category: 'Data Science', display_order: 5 },
  { id: 's6', name: 'Matplotlib', category: 'Data Science', display_order: 6 },
  { id: 's7', name: 'Seaborn', category: 'Data Science', display_order: 7 },
  { id: 's8', name: 'Scikit-learn', category: 'Machine Learning', display_order: 8 },
  { id: 's9', name: 'HTML', category: 'Development', display_order: 9 },
  { id: 's10', name: 'CSS', category: 'Development', display_order: 10 },
  { id: 's11', name: 'JavaScript', category: 'Development', display_order: 11 },
  { id: 's12', name: 'React', category: 'Development', display_order: 12 },
  { id: 's13', name: 'VS Code', category: 'Tools', display_order: 13 },
  { id: 's14', name: 'Git', category: 'Tools', display_order: 14 },
  { id: 's15', name: 'GitHub', category: 'Tools', display_order: 15 },
  { id: 's16', name: 'MySQL', category: 'Tools', display_order: 16 },
];

export const SKILL_CATEGORIES = [
  'Programming',
  'Data Science',
  'Machine Learning',
  'Development',
  'Tools',
];

export const DEFAULT_PROJECTS = [
  {
    id: 'p1',
    title: 'SmartBank AI',
    description: 'Intelligent Financial Risk Prediction System.',
    category: 'AI / Machine Learning',
    technologies: [],
    github_url: '',
    demo_url: '',
    image_path: '',
    featured: true,
    is_published: true,
  },
  {
    id: 'p2',
    title: 'ADRS',
    description: 'Accident Detection and Emergency Response System.',
    category: 'AI / Systems',
    technologies: [],
    github_url: '',
    demo_url: '',
    image_path: '',
    featured: true,
    is_published: true,
  },
  {
    id: 'p3',
    title: 'YojanaMitra',
    description: 'Government Scheme Assistance System.',
    category: 'Web / Assistance',
    technologies: [],
    github_url: '',
    demo_url: '',
    image_path: '',
    featured: true,
    is_published: true,
  },
];

export const DEFAULT_EDUCATION = [
  {
    id: 'e1',
    institution: 'Madhav Institute of Technology & Science (MITS), Gwalior, India',
    degree: 'B.Tech',
    branch: 'Artificial Intelligence',
    start_year: '',
    end_year: '',
    description: 'Editable placeholder: Add relevant academic details or coursework via the Admin Dashboard.',
  },
];

export const DEFAULT_CERTIFICATES = [];

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Skills', to: '/skills' },
  { label: 'Projects', to: '/projects' },
  { label: 'Certificates', to: '/certifications' },
  { label: 'Education', to: '/education' },
  { label: 'Contact', to: '/contact' },
];