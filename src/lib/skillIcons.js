const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';

const SKILL_ICON_MAP = {
  // Programming
  python: `${DEVICON}/python/python-original.svg`,
  'c++': `${DEVICON}/cplusplus/cplusplus-original.svg`,
  cpp: `${DEVICON}/cplusplus/cplusplus-original.svg`,
  c: `${DEVICON}/c/c-original.svg`,
  java: `${DEVICON}/java/java-original.svg`,
  sql: `${DEVICON}/azuresqldatabase/azuresqldatabase-original.svg`,
  javascript: `${DEVICON}/javascript/javascript-original.svg`,
  js: `${DEVICON}/javascript/javascript-original.svg`,
  typescript: `${DEVICON}/typescript/typescript-original.svg`,
  ts: `${DEVICON}/typescript/typescript-original.svg`,

  // Data Science & ML
  numpy: `${DEVICON}/numpy/numpy-original.svg`,
  pandas: `${DEVICON}/pandas/pandas-original.svg`,
  matplotlib: `${DEVICON}/matplotlib/matplotlib-original.svg`,
  seaborn: `${DEVICON}/seaborn/seaborn-original.svg`,
  'scikit-learn': `${DEVICON}/scikitlearn/scikitlearn-original.svg`,
  scikitlearn: `${DEVICON}/scikitlearn/scikitlearn-original.svg`,
  sklearn: `${DEVICON}/scikitlearn/scikitlearn-original.svg`,
  pytorch: `${DEVICON}/pytorch/pytorch-original.svg`,
  tensorflow: `${DEVICON}/tensorflow/tensorflow-original.svg`,
  keras: `${DEVICON}/keras/keras-original.svg`,
  opencv: `${DEVICON}/opencv/opencv-original.svg`,
  jupyter: `${DEVICON}/jupyter/jupyter-original.svg`,

  // Development
  html: `${DEVICON}/html5/html5-original.svg`,
  html5: `${DEVICON}/html5/html5-original.svg`,
  css: `${DEVICON}/css3/css3-original.svg`,
  css3: `${DEVICON}/css3/css3-original.svg`,
  react: `${DEVICON}/react/react-original.svg`,
  reactjs: `${DEVICON}/react/react-original.svg`,
  'next.js': `${DEVICON}/nextjs/nextjs-original.svg`,
  nextjs: `${DEVICON}/nextjs/nextjs-original.svg`,
  tailwind: `${DEVICON}/tailwindcss/tailwindcss-original.svg`,
  'tailwind css': `${DEVICON}/tailwindcss/tailwindcss-original.svg`,
  tailwindcss: `${DEVICON}/tailwindcss/tailwindcss-original.svg`,
  bootstrap: `${DEVICON}/bootstrap/bootstrap-original.svg`,
  'node.js': `${DEVICON}/nodejs/nodejs-original.svg`,
  nodejs: `${DEVICON}/nodejs/nodejs-original.svg`,
  express: `${DEVICON}/express/express-original.svg`,
  expressjs: `${DEVICON}/express/express-original.svg`,
  flask: `${DEVICON}/flask/flask-original.svg`,
  fastapi: `${DEVICON}/fastapi/fastapi-original.svg`,
  django: `${DEVICON}/django/django-plain.svg`,

  // Tools & Databases
  'vs code': `${DEVICON}/vscode/vscode-original.svg`,
  vscode: `${DEVICON}/vscode/vscode-original.svg`,
  git: `${DEVICON}/git/git-original.svg`,
  github: `${DEVICON}/github/github-original.svg`,
  mysql: `${DEVICON}/mysql/mysql-original.svg`,
  postgresql: `${DEVICON}/postgresql/postgresql-original.svg`,
  postgres: `${DEVICON}/postgresql/postgresql-original.svg`,
  mongodb: `${DEVICON}/mongodb/mongodb-original.svg`,
  supabase: `${DEVICON}/supabase/supabase-original.svg`,
  docker: `${DEVICON}/docker/docker-original.svg`,
  linux: `${DEVICON}/linux/linux-original.svg`,
  figma: `${DEVICON}/figma/figma-original.svg`,
  postman: `${DEVICON}/postman/postman-original.svg`,
};

export function resolveSkillIconUrl(skillName = '', customIconUrl = '') {
  if (customIconUrl && customIconUrl.trim()) {
    return customIconUrl.trim();
  }
  const key = skillName.trim().toLowerCase();
  return SKILL_ICON_MAP[key] || '';
}

export const SKILL_LEVEL_OPTIONS = [
  '',
  'Learning',
  'Beginner',
  'Intermediate',
  'Advanced',
];