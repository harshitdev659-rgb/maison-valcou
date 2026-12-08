import { useEffect, useState } from 'react';
import { Html, Text } from '@react-three/drei';
import { siteConfig } from '../../data/siteConfig';
import { InfoPanel3D } from '../components/InfoPanel3D';

interface ContactSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  preferredModelName: string;
  isCinematic: boolean;
}

export function ContactSet({
  scrollProgressRef,
  preferredModelName,
  isCinematic,
}: ContactSetProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedModel, setSelectedModel] = useState(preferredModelName);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSelectedModel(preferredModelName);
  }, [preferredModelName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <group position={[14, 1.25, -34]}>
      {/* Minimalist Atelier Desk Plinth */}
      <mesh position={[0, -1.65, 0]} receiveShadow>
        <boxGeometry args={[4.4, 2.2, 1.8]} />
        <meshStandardMaterial color="#1D080C" metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.54, 0]}>
        <boxGeometry args={[4.44, 0.03, 1.84]} />
        <meshStandardMaterial color="#C8BFA8" metalness={0.9} roughness={0.22} />
      </mesh>

      <Text position={[0, 1.85, 0]} fontSize={0.1} letterSpacing={0.2} color="#D9552B" anchorX="center">
        {siteConfig.contact.eyebrow.toUpperCase()}
      </Text>
      <Text position={[0, 1.52, 0]} fontSize={0.26} color="#EDE6DA" anchorX="center">
        {siteConfig.contact.title}
      </Text>

      {/* Floating 3D Glass Plate with Real HTML Inputs via <Html transform> */}
      {!isCinematic && (
        <InfoPanel3D
          position={[0, 0.2, 0.1]}
          width={3.6}
          height={2.1}
          activeRange={[0.72, 0.94]}
          scrollProgressRef={scrollProgressRef}
        >
          <Html
            transform
            distanceFactor={3.4}
            position={[0, 0, 0.04]}
            className="w-[340px] select-none"
          >
            {submitted ? (
              <div className="border border-[#C8BFA8]/40 bg-[#2A0D12]/95 p-6 text-[#EDE6DA]">
                <p className="font-mono-tech text-[10px] text-[#D9552B]">
                  {siteConfig.contact.form.successTitle}
                </p>
                <p className="mt-2 font-editorial text-xl">Thank you, {name}.</p>
                <p className="mt-2 text-xs text-[#C8BFA8]">
                  {selectedModel} — {siteConfig.contact.form.successBody}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                  }}
                  className="mt-4 cursor-pointer font-mono-tech text-[10px] text-[#D9552B] underline"
                >
                  {siteConfig.contact.form.resetLabel}
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-3.5 bg-[#2A0D12]/90 p-5 text-[#EDE6DA]"
              >
                <div>
                  <label className="block font-mono-tech text-[9px] text-[#C8BFA8]">
                    {siteConfig.contact.form.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={siteConfig.contact.form.namePlaceholder}
                    className="mt-1 w-full border-b border-[#C8BFA8]/40 bg-transparent py-1.5 text-xs text-[#EDE6DA] focus:border-[#D9552B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-[9px] text-[#C8BFA8]">
                    {siteConfig.contact.form.emailLabel}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={siteConfig.contact.form.emailPlaceholder}
                    className="mt-1 w-full border-b border-[#C8BFA8]/40 bg-transparent py-1.5 text-xs text-[#EDE6DA] focus:border-[#D9552B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-[9px] text-[#C8BFA8]">
                    {siteConfig.contact.form.modelLabel}
                  </label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="mt-1 w-full border-b border-[#C8BFA8]/40 bg-[#4A1620] px-1.5 py-1.5 text-xs text-[#EDE6DA] focus:border-[#D9552B] focus:outline-none"
                  >
                    {siteConfig.watches.map((w) => (
                      <option key={w.id} value={w.name}>
                        {w.name} ({w.reference})
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full cursor-pointer bg-[#C8BFA8] py-2 font-mono-tech text-[10px] text-[#2A0D12] transition-colors hover:bg-[#EDE6DA]"
                >
                  {siteConfig.contact.form.submitLabel}
                </button>
              </form>
            )}
          </Html>
        </InfoPanel3D>
      )}
    </group>
  );
}
