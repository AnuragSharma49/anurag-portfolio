import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  DEFAULT_CERTIFICATES,
  DEFAULT_EDUCATION,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
} from '../lib/defaultData';

const PortfolioContext = createContext(null);

function normalizeProfile(row) {
  if (!row) return DEFAULT_PROFILE;
  return {
    ...DEFAULT_PROFILE,
    ...row,
    shortRoles:
      Array.isArray(row.short_roles) && row.short_roles.length > 0
        ? row.short_roles
        : DEFAULT_PROFILE.shortRoles,
  };
}

async function fetchAllPortfolioData() {
  const [profileRes, projectsRes, skillsRes, certsRes, eduRes] = await Promise.all([
    supabase.from('profiles').select('*').limit(1).maybeSingle(),
    supabase
      .from('projects')
      .select('*')
      .eq('is_published', true)
      .order('featured', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('skills')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('certificates')
      .select('*')
      .eq('is_published', true)
      .order('issue_date', { ascending: false, nullsFirst: false }),
    supabase
      .from('education')
      .select('*')
      .order('start_year', { ascending: false, nullsFirst: false }),
  ]);

  const firstError =
    profileRes.error ||
    projectsRes.error ||
    skillsRes.error ||
    certsRes.error ||
    eduRes.error;

  if (firstError) throw firstError;

  return {
    profile: normalizeProfile(profileRes.data),
    projects: projectsRes.data ?? [],
    skills: skillsRes.data ?? [],
    certificates: certsRes.data ?? [],
    education: eduRes.data ?? [],
  };
}

export function PortfolioProvider({ children }) {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [projects, setProjects] = useState(DEFAULT_PROJECTS);
  const [skills, setSkills] = useState(DEFAULT_SKILLS);
  const [certificates, setCertificates] = useState(DEFAULT_CERTIFICATES);
  const [education, setEducation] = useState(DEFAULT_EDUCATION);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState(null);
  const [source, setSource] = useState(isSupabaseConfigured ? 'supabase' : 'local');

  const refreshPortfolio = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setSource('local');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const next = await fetchAllPortfolioData();
      setProfile(next.profile);
      setProjects(next.projects);
      setSkills(next.skills);
      setCertificates(next.certificates);
      setEducation(next.education);
      setSource('supabase');
    } catch (err) {
      console.error('Failed to load portfolio data from Supabase:', err);
      setError('Could not load live portfolio data. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    let active = true;
    fetchAllPortfolioData()
      .then((next) => {
        if (!active) return;
        setProfile(next.profile);
        setProjects(next.projects);
        setSkills(next.skills);
        setCertificates(next.certificates);
        setEducation(next.education);
        setSource('supabase');
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        console.error('Failed to load portfolio data from Supabase:', err);
        setError('Could not load live portfolio data. Please check your connection.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        profile,
        projects,
        skills,
        certificates,
        education,
        loading,
        error,
        source,
        refreshPortfolio,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside <PortfolioProvider>');
  return ctx;
}