import React, { useState, useEffect } from "react";
import { Mail, Copy, Check, ExternalLink, X } from "lucide-react";
import { SUPPORT_EMAIL } from "../lib/legal";

interface FooterProps {
  setActiveTab: (tab: string) => void;
}

const FEEDBACK_FORM = "https://docs.google.com/forms/d/e/1FAIpQLSdBPsSL8NW7jvUWrzpD9-BSDsOLNjLKucc9Z5fTUDmUbkl6oA/viewform";

export const Footer: React.FC<FooterProps> = ({ setActiveTab }) => {
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Close on Escape key
  useEffect(() => {
    if (!contactModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setContactModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [contactModalOpen]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy email: ", err);
    }
  };

  return (
    <>
      <footer className="dark w-full border-t border-line bg-background px-6 pb-8 pt-12 text-fg">
        <div className="band-inner">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <p className="font-display text-[1.1rem] font-extrabold text-primary">connectors.</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
              {[["Find mentors", "find-mentor"], ["Become a mentor", "become-mentor"], ["FAQ", "faq"], ["Terms", "terms"]].map(([label, tab]) => (
                <li key={tab}>
                  <button onClick={() => setActiveTab(tab)} className="hover:text-primary">{label}</button>
                </li>
              ))}
              <li>
                <a href={FEEDBACK_FORM} target="_blank" rel="noopener noreferrer" className="hover:text-primary">Share feedback</a>
              </li>
              <li>
                <button type="button" onClick={() => setContactModalOpen(true)} className="hover:text-primary">Contact us</button>
              </li>
            </ul>
          </div>
          <p className="mt-6 border-t border-line pt-6 text-center text-xs text-faint">© 2026 Connectors. Built for students, by students.</p>
        </div>
      </footer>

      {/* Contact us modal */}
      {contactModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setContactModalOpen(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
        >
          <div className="glass-card w-full max-w-md p-6 sm:p-7 rounded-3xl border border-fg/15 bg-surface-container-low/95 shadow-2xl relative overflow-hidden">

            {/* Modal Header */}
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <Mail size={20} />
                </div>
                <h3 id="contact-modal-title" className="text-xl font-bold text-on-surface">
                  Contact us
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setContactModalOpen(false)}
                className="p-1.5 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-fg/10 transition-colors"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="relative z-10 space-y-4">
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Have a question, a concern, or want to report something? Write to us:
              </p>

              {/* Email Address Display */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container-lowest border border-fg/10 text-on-surface text-sm font-medium">
                <span className="select-text truncate mr-2 font-mono text-xs sm:text-sm text-primary">
                  {SUPPORT_EMAIL}
                </span>
                <span className="text-xs text-on-surface-variant/60 flex-shrink-0">
                  Official Support
                </span>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-2">
                {/* 1. Send email */}
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=Connectors%20-%20Question`}
                  className="w-full kinetic-gradient text-on-fg font-semibold text-sm px-4 py-3 rounded-xl hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-primary/25"
                >
                  <Mail size={16} />
                  Send email
                </a>

                {/* 2. Open in Gmail */}
                <a
                  href={`https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(
                    SUPPORT_EMAIL
                  )}&su=Connectors%20-%20Question`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full border border-fg/15 bg-fg/5 hover:bg-fg/10 hover:border-fg/25 text-on-surface font-semibold text-sm px-4 py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <ExternalLink size={16} className="text-primary" />
                  Open in Gmail
                </a>

                {/* 3. Copy email */}
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="w-full border border-fg/10 bg-transparent hover:bg-fg/5 text-on-surface-variant hover:text-on-surface font-medium text-sm px-4 py-2.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check size={16} className="text-green-400" />
                      <span className="text-green-400 font-semibold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={16} />
                      <span>Copy email</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
