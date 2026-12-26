import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Download, ExternalLink, Eye, FileText, X } from 'lucide-react';
import SectionHeading from '../../components/common/SectionHeading';
import { usePortfolio } from '../../context/PortfolioContext';

function checkIsPdf(cert) {
  return (
    cert?.file_type === 'pdf' ||
    String(cert?.file_path || '')
      .toLowerCase()
      .includes('.pdf')
  );
}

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
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="soft-card mt-10 px-6 py-16 text-center"
        >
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
        </motion.div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {certs.map((cert, idx) => {
            const isPdf = checkIsPdf(cert);

            return (
              <motion.article
                key={cert.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: idx * 0.07 }}
                className="soft-card flex flex-col overflow-hidden transition hover:-translate-y-1"
              >
                {/* Live PDF or Image Preview */}
                <button
                  type="button"
                  onClick={() => setPreviewCert(cert)}
                  aria-label={`Preview ${cert.title}`}
                  className="group relative flex aspect-[16/10] w-full cursor-pointer items-center justify-center overflow-hidden border-b border-[var(--border-color)] bg-white text-left"
                >
                  {!cert.file_path ? (
                    <div className="flex h-full w-full items-center justify-center bg-[var(--bg-muted)]">
                      <FileText size={36} className="text-[var(--accent)]/80" />
                    </div>
                  ) : isPdf ? (
                    <>
                      <iframe
                        src={`${cert.file_path}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                        title={`${cert.title} preview`}
                        loading="lazy"
                        tabIndex={-1}
                        className="pointer-events-none h-full w-full border-0 bg-white"
                      />
                      <span className="absolute top-2.5 right-2.5 rounded-md bg-[#06112b]/85 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        PDF
                      </span>
                    </>
                  ) : (
                    <img
                      src={cert.file_path}
                      alt={cert.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  )}

                  {/* Subtle hover overlay */}
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#06112b]/0 text-xs font-semibold text-white opacity-0 transition group-hover:bg-[#06112b]/35 group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#06112b]/90 px-3 py-1.5">
                      <Eye size={14} />
                      Open Preview
                    </span>
                  </span>
                </button>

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

      {/* Full Preview Modal */}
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
              className="soft-card flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] px-5 py-3.5">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-[var(--text-primary)]">
                    {previewCert.title}
                  </h3>
                  <p className="truncate text-xs text-[var(--text-secondary)]">
                    {previewCert.organization}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {previewCert.file_path && (
                    <a
                      href={previewCert.file_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <ExternalLink size={13} />
                      Open in New Tab
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewCert(null)}
                    aria-label="Close preview"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-primary)]"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto bg-[var(--bg-muted)] p-4">
                {!previewCert.file_path ? (
                  <p className="py-16 text-center text-sm text-[var(--text-secondary)]">
                    No file uploaded for this certificate yet.
                  </p>
                ) : checkIsPdf(previewCert) ? (
                  <iframe
                    src={previewCert.file_path}
                    title={previewCert.title}
                    className="h-[72vh] w-full rounded-lg border-0 bg-white"
                  />
                ) : (
                  <img
                    src={previewCert.file_path}
                    alt={previewCert.title}
                    className="mx-auto max-h-[72vh] rounded-lg object-contain"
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