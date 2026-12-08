import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Text } from '@react-three/drei';
import * as THREE from 'three';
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
  const rootRef = useRef<THREE.Group>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedModel, setSelectedModel] = useState(preferredModelName);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSelectedModel(preferredModelName);
  }, [preferredModelName]);

  useFrame(() => {
    if (rootRef.current) {
      rootRef.current.visible = Math.abs(scrollProgressRef.current - 0.82) < 0.2;
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <group ref={rootRef} position={[14, 1.25, -34]}>
      <mesh position={[0, -1.65, 0]}>
        <boxGeometry args={[4.4, 2.2, 1.8]} />
        <meshStandardMaterial color="#0A1124" metalness={0.35} roughness={0.42} />
      </mesh>
      <mesh position={[0, -0.54, 0]}>
        <boxGeometry args={[4.44, 0.03, 1.84]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.2} />
      </mesh>

      <Text
        position={[0, 2.08, 0]}
        font="/fonts/sans.woff"
        sdfGlyphSize={64}
        fontSize={0.11}
        letterSpacing={0.2}
        color="#D4A27F"
        anchorX="center"
      >
        {siteConfig.contact.eyebrow.toUpperCase()}
      </Text>
      <Text
        position={[0, 1.78, 0]}
        font="/fonts/serif.woff"
        sdfGlyphSize={64}
        fontSize={0.32}
        color="#E8E6E1"
        anchorX="center"
      >
        {siteConfig.contact.title}
      </Text>

      {!isCinematic && (
        <InfoPanel3D
          position={[0, 0.02, 0.1]}
          width={3.6}
          height={2.1}
          activeRange={[0.7, 0.94]}
          scrollProgressRef={scrollProgressRef}
        >
          <Html
            transform
            distanceFactor={3.8}
            position={[0, 0, 0.04]}
            className="w-[320px] select-none"
          >
            {submitted ? (
              <div className="border border-[#D4A27F]/45 bg-[#07070A]/95 p-6 text-[#E8E6E1]">
                <p className="font-mono-tech text-[10px] text-[#D4A27F]">
                  {siteConfig.contact.form.successTitle}
                </p>
                <p className="mt-2 font-editorial text-xl">Thank you, {name}.</p>
                <p className="mt-2 text-xs text-[#8A93A6]">
                  {selectedModel} — {siteConfig.contact.form.successBody}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                  }}
                  className="mt-4 cursor-pointer font-mono-tech text-[10px] text-[#D4A27F] underline"
                >
                  {siteConfig.contact.form.resetLabel}
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-3.5 bg-[#07070A]/92 p-5 text-[#E8E6E1]"
              >
                <div>
                  <label className="block font-mono-tech text-[9px] text-[#8A93A6]">
                    {siteConfig.contact.form.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={siteConfig.contact.form.namePlaceholder}
                    className="mt-1 w-full border-b border-[#D4A27F]/40 bg-transparent py-1.5 text-xs text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-[9px] text-[#8A93A6]">
                    {siteConfig.contact.form.emailLabel}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={siteConfig.contact.form.emailPlaceholder}
                    className="mt-1 w-full border-b border-[#D4A27F]/40 bg-transparent py-1.5 text-xs text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-[9px] text-[#8A93A6]">
                    {siteConfig.contact.form.modelLabel}
                  </label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="mt-1 w-full border-b border-[#D4A27F]/40 bg-[#0E1B3D] px-1.5 py-1.5 text-xs text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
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
                  className="w-full cursor-pointer bg-[#D4A27F] py-2 font-mono-tech text-[10px] text-[#07070A] transition-colors hover:bg-[#E8E6E1]"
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
