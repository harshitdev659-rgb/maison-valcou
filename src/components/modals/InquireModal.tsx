import { useState } from 'react';
import { X } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';

interface InquireModalProps {
  open: boolean;
  initialModelName: string;
  initialSummary: string;
  onClose: () => void;
}

export function InquireModal({
  open,
  initialModelName,
  initialSummary,
  onClose,
}: InquireModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [modelName, setModelName] = useState(initialModelName);
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Private Viewing Inquiry"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07070A]/88 px-4 py-8 backdrop-blur-md"
    >
      <div className="w-full max-w-md border border-[#D4A27F]/40 bg-[#07070A] p-6 text-left text-[#E8E6E1]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="type-label text-[#D4A27F]">
              {siteConfig.contact.eyebrow}
            </p>
            <h2 className="mt-1 type-h2">{siteConfig.contact.title}</h2>
            <p className="mt-1 type-caption text-[#9CA5B8]">{initialSummary}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry modal"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer border border-[#D4A27F]/40 p-1.5 text-[#E8E6E1] hover:border-[#D4A27F] hover:text-[#D4A27F]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-6 border-t border-[#D4A27F]/20 pt-5">
            <p className="type-label text-[#D4A27F]">
              {siteConfig.contact.form.successTitle}
            </p>
            <p className="mt-2 type-h3">Thank you, {name}.</p>
            <p className="mt-2 type-body text-[#9CA5B8]">
              {modelName} ({initialSummary}) — {siteConfig.contact.form.successBody}
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setName('');
                setEmail('');
                onClose();
              }}
              className="mt-5 min-h-[44px] w-full cursor-pointer border border-[#D4A27F] py-2.5 type-label text-[#E8E6E1] transition-colors hover:bg-[#D4A27F] hover:text-[#07070A]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="modal-inquiry-name"
                className="block type-label text-[#9CA5B8]"
              >
                {siteConfig.contact.form.nameLabel}
              </label>
              <input
                id="modal-inquiry-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={siteConfig.contact.form.namePlaceholder}
                className="mt-1 min-h-[44px] w-full border-b border-[#D4A27F]/40 bg-transparent py-1.5 type-body text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="modal-inquiry-email"
                className="block type-label text-[#9CA5B8]"
              >
                {siteConfig.contact.form.emailLabel}
              </label>
              <input
                id="modal-inquiry-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={siteConfig.contact.form.emailPlaceholder}
                className="mt-1 min-h-[44px] w-full border-b border-[#D4A27F]/40 bg-transparent py-1.5 type-body text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="modal-inquiry-model"
                className="block type-label text-[#9CA5B8]"
              >
                {siteConfig.contact.form.modelLabel}
              </label>
              <select
                id="modal-inquiry-model"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="mt-1 min-h-[44px] w-full border-b border-[#D4A27F]/40 bg-[#07070A] px-2 py-1.5 type-body text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
              >
                {siteConfig.watches.map((w) => (
                  <option key={w.id} value={w.name} className="bg-[#07070A] text-[#E8E6E1]">
                    {w.name} ({w.reference} · {w.price})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="min-h-[44px] w-full cursor-pointer border border-[#D4A27F] bg-transparent py-2.5 type-label text-[#E8E6E1] transition-colors hover:bg-[#D4A27F] hover:text-[#07070A]"
            >
              {siteConfig.contact.form.submitLabel}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
