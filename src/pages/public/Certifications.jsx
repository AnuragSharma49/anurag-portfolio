import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Download, Eye, FileText, X } from 'lucide-react';
import SectionHeading from '../../components/common/SectionHeading';
import { usePortfolio } from '../../context/PortfolioContext';

export default function Certifications() {
  const { certificates, loading } = usePortfolio();
  const [previewCert, setPreviewCert] = useState(null);
  const certs = certificates.filter((c) => c.is_published);

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Credentials"
        title="Certifications"
        description="Verified certificates uploaded as PDFs or images via the Admin Dashboard."
      />

      {loading && certificates.length === 0 ? (
        <p className="mt-10 text-sm text-[var(--text-secondary)]">Loading certificates...</p>
      ) : certs.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-light)] text-[var(--accent)]">
            <Award size={24} />
          </div>
          <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">
            No certificates uploaded yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
            Certificates (PDF or image) added through the Admin Dashboard will appear here with
            preview and download options.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {certs.map((cert, idx) => {
            const isPdf = cert.file_type === 'pdf' || cert.file_path?.toLowerCase().endsWith('.pdf');

            return (
              <motion.article
                key={cert.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="flex flex-col overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] transition hover:border-[var(--accent)]"
              >
                <div className="flex aspect-[16/10] items-center justify-center border-b border-[var(--border-color)] bg-[var(--bg-muted)]">
                  {isPdf || !cert.file_path ? (
                    <FileText size={36} className="text-[var(--accent)]/80" />
                  ) : (
                    <img
                      src={cert.file_path}
                      alt={cert.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{cert.title}</h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{cert.organization}</p>
                  {cert.issue_date && (
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Issued: {cert.issue_date}
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-color)] pt-4">
                    <button
                      type="button"
                      onClick={() => setPreviewCert(cert)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0a192f] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#60a5fa] dark:text-[#071120]"
                    >
                      <Eye size={14} />
                      View
                    </button>
                    {cert.file_path && (
                      <a
                        href={cert.file_path}
                        download
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        <Download size={14} />
                        Download
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      <AnimatePresence>
        {previewCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-color)] px-5 py-3.5">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    {previewCert.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">{previewCert.organization}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewCert(null)}
                  aria-label="Close preview"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-primary)]"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="flex-1 overflow-auto bg-[var(--bg-muted)] p-4">
                {previewCert.file_type === 'pdf' ||
                previewCert.file_path?.toLowerCase().endsWith('.pdf') ? (
                  <iframe
                    src={previewCert.file_path}
                    title={previewCert.title}
                    className="h-[70vh] w-full rounded-lg bg-white"
                  />
                ) : (
                  <img
                    src={previewCert.file_path}
                    alt={previewCert.title}
                    className="mx-auto max-h-[70vh] rounded-lg object-contain"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}