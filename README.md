# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.



# Portfolio Website Technology Stack

| Layer              | Technology Used                         | Purpose                                      |
|--------------------|-----------------------------------------|----------------------------------------------|
| Frontend           | React 19                                 | Builds the user interface.                  |
| Build Tool         | Vite                                    | Development server and production build.    |
| Programming Language | JavaScript (JSX)                       | Handles website functionality and logic.    |
| Styling            | Tailwind CSS v4                         | Website styling and responsive design.      |
| Animations         | Framer Motion                           | Creates animations and transitions.         |
| Routing            | React Router DOM                        | Handles page navigation.                    |
| Icons              | Lucide React, Custom SVGs               | Provides interface and social icons.        |
| Backend            | Supabase                                | Provides backend services and APIs.         |
| Database           | PostgreSQL                              | Stores website data.                        |
| Authentication     | Supabase Auth                           | Handles admin login and sessions.           |
| File Storage       | Supabase Storage                        | Stores images, certificates and resume.     |
| Serverless Backend | Supabase Edge Functions                 | Handles server-side operations.             |
| Email Service      | Resend API                              | Sends contact-form notifications.           |
| API Integration    | Supabase REST API (PostgREST)           | Connects frontend with database operations.|
| Version Control    | Git                                     | Tracks code changes.                        |
| Code Repository    | GitHub                                  | Stores source code.                         |
| Hosting            | Vercel                                  | Hosts and deploys the website.              |
| CDN                | Vercel Edge CDN                         | Delivers website content globally.          |
| Code Quality       | ESLint                                  | Identifies coding errors.                  |

---------------------------------------------------------------------------------------------------------------------


                 VISITORS / ADMIN
                        |
                        v
                  FRONTEND
             React 19 + JavaScript
                        |
          +-------------+-------------+
          |             |             |
          v             v             v
       Vite         Tailwind CSS   Framer Motion
    Build Tool        Styling       Animation
          |
          v
                   BACKEND
                    Supabase
                        |
          +-------------+-------------+
          |             |             |
          v             v             v
      PostgreSQL    Supabase Auth   Storage
      Database       Login          Files
          |
          v
                 SUPABASE APIs
                        |
                        v
              Supabase Edge Function
                        |
                        v
                   Resend API
                        |
                        v
                Email Notification


             DEVELOPMENT & DEPLOYMENT

       VS Code → Git → GitHub → Vercel
                                  |
                                  v
                              Live Website