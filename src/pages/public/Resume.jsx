import { motion } from 'framer-motion';
import { Download, FileText } from 'lucide-react';
import SectionHeading from '../../components/common/SectionHeading';
import { usePortfolio } from '../../context/PortfolioContext';

export default function Resume() {
  const { profile } = usePortfolio();
  const resumeUrl = profile.resume_path;

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <SectionHeading
          eyebrow="Curriculum Vitae"
          title="Resume"
          description="Preview or download the latest resume uploaded through the Admin Dashboard."
        />
        {resumeUrl && (
          <motion.a
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1 }}
            href={resumeUrl}
            download
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-[#0a192f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#60a5fa] dark:text-[#071120]"
          >
            <Download size={16} />
            Download Resume
          </motion.a>
        )}
      </div>

      {!resumeUrl ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="soft-card mt-10 px-6 py-16 text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-light)] text-[var(--accent)]">
            <FileText size={24} />
          </div>
          <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">
            Resume not uploaded yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
            Once you upload your PDF resume in the Admin Dashboard, visitors will be able to
            preview and download it directly from this page.
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="soft-card mt-10 overflow-hidden"
        >
          <iframe
            src={resumeUrl}
            title={`${profile.name} Resume`}
            className="h-[75vh] w-full bg-white"
          />
        </motion.div>
      )}
    </section>
  );
}