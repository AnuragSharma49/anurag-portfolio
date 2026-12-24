import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, Loader2, Mail, MapPin, Send } from 'lucide-react';
import {
  DynamicSocialIcon,
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
  XIcon,
  sanitizeSocialUrl,
} from '../../components/common/SocialIcons';
import SectionHeading from '../../components/common/SectionHeading';
import { usePortfolio } from '../../context/PortfolioContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';

const INITIAL_FORM = {
  visitor_name: '',
  visitor_email: '',
  subject: '',
  message: '',
  website: '', // Hidden honeypot field — bots fill this, humans don't
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const { profile } = usePortfolio();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const extraLinks = Array.isArray(profile.social_links)
    ? profile.social_links.filter((l) => l?.label && sanitizeSocialUrl(l?.url))
    : [];

  const validate = () => {
    const next = {};
    if (!form.visitor_name.trim() || form.visitor_name.trim().length < 2) {
      next.visitor_name = 'Please enter your name (at least 2 characters).';
    }
    if (!EMAIL_REGEX.test(form.visitor_email.trim())) {
      next.visitor_email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim() || form.subject.trim().length < 3) {
      next.subject = 'Please enter a subject (at least 3 characters).';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please enter a message (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (form.website.trim() !== '') return;
    if (!validate()) return;

    if (!isSupabaseConfigured || !supabase) {
      setStatus({
        type: 'error',
        text: 'Backend service is not configured. Please check environment variables.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke('submit-contact', {
        body: {
          visitor_name: form.visitor_name.trim(),
          visitor_email: form.visitor_email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          website: form.website,
        },
      });

      if (error) {
        let serverMessage = 'Could not send your message. Please try again.';
        try {
          const errBody = await error.context?.json?.();
          if (errBody?.error) serverMessage = errBody.error;
        } catch {
          // Keep friendly fallback error message
        }
        setStatus({ type: 'error', text: serverMessage });
        return;
      }

      if (data?.saved && data?.emailSent) {
        setStatus({
          type: 'success',
          text: data.message || 'Message sent and email notification confirmed!',
        });
        setForm(INITIAL_FORM);
      } else if (data?.saved) {
        setStatus({
          type: 'info',
          text:
            data.message ||
            'Your message was saved in the Admin Inbox, though email notification was not confirmed.',
        });
        setForm(INITIAL_FORM);
      } else {
        setStatus({
          type: 'error',
          text: data?.error || 'Message could not be saved. Please try again.',
        });
      }
    } catch {
      setStatus({
        type: 'error',
        text: 'Network error. Please check your connection and try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `mt-1.5 w-full rounded-lg border bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent)] ${
      errors[field] ? 'border-red-500' : 'border-[var(--border-color)]'
    }`;

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Get in Touch"
        title="Contact"
        description="Send a message regarding AI/ML collaborations, projects, or software development."
      />

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06 }}
          className="space-y-4 lg:col-span-4"
        >
          <div className="soft-card p-6">
            <h3 className="text-base font-bold text-[var(--text-primary)]">Details</h3>
            <div className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
              <div className="flex items-center gap-2.5">
                <MapPin size={16} className="shrink-0 text-[var(--accent)]" />
                <span>{profile.location}</span>
              </div>
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-2.5 transition hover:text-[var(--accent)]"
                >
                  <Mail size={16} className="shrink-0 text-[var(--accent)]" />
                  <span>{profile.email}</span>
                </a>
              )}
              {profile.github_url && (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 transition hover:text-[var(--accent)]"
                >
                  <GithubIcon size={16} className="shrink-0 text-[var(--accent)]" />
                  <span>GitHub Profile</span>
                </a>
              )}
              {profile.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 transition hover:text-[var(--accent)]"
                >
                  <LinkedinIcon size={16} className="shrink-0 text-[var(--accent)]" />
                  <span>LinkedIn Profile</span>
                </a>
              )}
              {profile.instagram_url && (
                <a
                  href={profile.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 transition hover:text-[var(--accent)]"
                >
                  <InstagramIcon size={16} className="shrink-0 text-[var(--accent)]" />
                  <span>Instagram Profile</span>
                </a>
              )}
              {profile.x_url && (
                <a
                  href={profile.x_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 transition hover:text-[var(--accent)]"
                >
                  <XIcon size={14} className="shrink-0 text-[var(--accent)]" />
                  <span>X Profile</span>
                </a>
              )}
              {extraLinks.map((item, idx) => (
                <a
                  key={`${item.platform}-${item.label}-${idx}`}
                  href={sanitizeSocialUrl(item.url)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 transition hover:text-[var(--accent)]"
                >
                  <DynamicSocialIcon
                    platform={item.platform}
                    size={16}
                    className="shrink-0 text-[var(--accent)]"
                  />
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14 }}
          onSubmit={handleSubmit}
          noValidate
          className="soft-card p-6 sm:p-8 lg:col-span-8"
        >
          {/* Hidden Honeypot field for spam protection */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={handleChange}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="visitor_name" className="text-sm font-medium text-[var(--text-primary)]">
                Name
              </label>
              <input
                id="visitor_name"
                name="visitor_name"
                type="text"
                placeholder="Your full name"
                value={form.visitor_name}
                onChange={handleChange}
                className={inputClass('visitor_name')}
              />
              {errors.visitor_name && (
                <p className="mt-1 text-xs text-red-500">{errors.visitor_name}</p>
              )}
            </div>

            <div>
              <label htmlFor="visitor_email" className="text-sm font-medium text-[var(--text-primary)]">
                Email
              </label>
              <input
                id="visitor_email"
                name="visitor_email"
                type="email"
                placeholder="you@example.com"
                value={form.visitor_email}
                onChange={handleChange}
                className={inputClass('visitor_email')}
              />
              {errors.visitor_email && (
                <p className="mt-1 text-xs text-red-500">{errors.visitor_email}</p>
              )}
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="subject" className="text-sm font-medium text-[var(--text-primary)]">
              Subject
            </label>
            <input
              id="subject"
              name="subject"
              type="text"
              placeholder="What is this regarding?"
              value={form.subject}
              onChange={handleChange}
              className={inputClass('subject')}
            />
            {errors.subject && <p className="mt-1 text-xs text-red-500">{errors.subject}</p>}
          </div>

          <div className="mt-5">
            <label htmlFor="message" className="text-sm font-medium text-[var(--text-primary)]">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              rows={5}
              placeholder="Write your message here..."
              value={form.message}
              onChange={handleChange}
              className={inputClass('message')}
            />
            {errors.message && <p className="mt-1 text-xs text-red-500">{errors.message}</p>}
          </div>

          {status && (
            <div
              role="status"
              className={`mt-5 flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm ${
                status.type === 'error'
                  ? 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400'
                  : status.type === 'success'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-[var(--accent)]/30 bg-[var(--accent-light)]/50 text-[var(--text-primary)]'
              }`}
            >
              {status.type === 'error' ? (
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
              ) : status.type === 'success' ? (
                <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
              ) : (
                <Info size={17} className="mt-0.5 shrink-0 text-[var(--accent)]" />
              )}
              <span>{status.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0a192f] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#60a5fa] dark:text-[#071120]"
          >
            {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </motion.form>
      </div>
    </section>
  );
}