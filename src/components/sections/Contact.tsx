import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { Button } from '../ui/Button';

interface ContactProps {
  isCinematic: boolean;
  preferredModelName?: string;
}

export function Contact({ isCinematic, preferredModelName }: ContactProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedModel, setSelectedModel] = useState(
    preferredModelName ?? siteConfig.watches[0].name
  );
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preferredModelName) {
      setSelectedModel(preferredModelName);
    }
  }, [preferredModelName]);

  if (isCinematic) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      className="relative z-20 bg-[#2A0D12] px-6 py-28 text-[#EDE6DA] md:px-12"
    >
      <div className="mx-auto max-w-7xl">
        <div className="hairline-b pb-5">
          <p className="font-mono-tech text-[10px] text-[#D9552B]">{siteConfig.contact.eyebrow}</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="font-editorial text-[clamp(2.2rem,4vw,3.6rem)] leading-[0.98] text-[#EDE6DA]">
              {siteConfig.contact.title}
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#C8BFA8]/85">
              {siteConfig.contact.subtitle}
            </p>

            <div className="hairline-t mt-10 space-y-4 pt-6">
              <div>
                <span className="block font-mono-tech text-[9px] text-[#9C8A82]">
                  {siteConfig.contact.addressLabel}
                </span>
                <span className="mt-1 block text-xs text-[#EDE6DA]">{siteConfig.contact.address}</span>
              </div>
              <div>
                <span className="block font-mono-tech text-[9px] text-[#9C8A82]">
                  {siteConfig.contact.emailLabel}
                </span>
                <span className="mt-1 block text-xs text-[#EDE6DA]">{siteConfig.contact.email}</span>
              </div>
              <div>
                <span className="block font-mono-tech text-[9px] text-[#9C8A82]">
                  {siteConfig.contact.hoursLabel}
                </span>
                <span className="mt-1 block text-xs text-[#EDE6DA]">{siteConfig.contact.hours}</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-6 md:col-start-7">
            {submitted ? (
              <div className="border border-[rgba(200,191,168,0.28)] bg-[#4A1620] p-8">
                <div className="flex items-center gap-3 text-[#D9552B]">
                  <Check className="h-4 w-4" />
                  <span className="font-mono-tech text-[10px]">
                    {siteConfig.contact.form.successBadge}
                  </span>
                </div>
                <p className="mt-4 font-editorial text-2xl text-[#EDE6DA]">Thank you, {name}.</p>
                <p className="mt-2 text-sm text-[#EDE6DA]/85">
                  Selected reference: <span className="text-[#C8BFA8]">{selectedModel}</span>.{' '}
                  {siteConfig.contact.form.successBody} ({email})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                  }}
                  className="mt-6 cursor-pointer font-mono-tech text-[10px] text-[#C8BFA8] underline hover:text-[#D9552B]"
                >
                  {siteConfig.contact.form.resetLabel}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label
                    htmlFor="valcou-name"
                    className="block font-mono-tech text-[10px] text-[#C8BFA8]"
                  >
                    {siteConfig.contact.form.nameLabel}
                  </label>
                  <input
                    id="valcou-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={siteConfig.contact.form.namePlaceholder}
                    className="mt-2 w-full border-b border-[rgba(200,191,168,0.38)] bg-transparent py-3 text-sm text-[#EDE6DA] placeholder:text-[#9C8A82]/75 focus:border-[#D9552B] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="valcou-email"
                    className="block font-mono-tech text-[10px] text-[#C8BFA8]"
                  >
                    {siteConfig.contact.form.emailLabel}
                  </label>
                  <input
                    id="valcou-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={siteConfig.contact.form.emailPlaceholder}
                    className="mt-2 w-full border-b border-[rgba(200,191,168,0.38)] bg-transparent py-3 text-sm text-[#EDE6DA] placeholder:text-[#9C8A82]/75 focus:border-[#D9552B] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="valcou-model"
                    className="block font-mono-tech text-[10px] text-[#C8BFA8]"
                  >
                    {siteConfig.contact.form.modelLabel}
                  </label>
                  <select
                    id="valcou-model"
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="mt-2 w-full border-b border-[rgba(200,191,168,0.38)] bg-[#4A1620] px-2 py-3 text-sm text-[#EDE6DA] focus:border-[#D9552B] focus:outline-none"
                  >
                    {siteConfig.watches.map((w) => (
                      <option key={w.id} value={w.name}>
                        {w.name} ({w.reference})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-2">
                  <Button type="submit" variant="primary">
                    {siteConfig.contact.form.submitLabel}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
