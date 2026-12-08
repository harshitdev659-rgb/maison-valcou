import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Text } from '@react-three/drei';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';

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
  const [formReady, setFormReady] = useState(false);

  useEffect(() => {
    setSelectedModel(preferredModelName);
  }, [preferredModelName]);

  useFrame(() => {
    const p = scrollProgressRef.current;
    const isVisible = p > 0.72;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    // Keep HTML form hidden while camera is flying in; fade in cleanly once arrived
    const arrived = p >= 0.9;
    if (arrived !== formReady) {
      setFormReady(arrived);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <group ref={rootRef} position={[14, 1.25, -34]}>
      <Text
        position={[0, 1.88, 0]}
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
        position={[0, 1.56, 0]}
        font="/fonts/serif.woff"
        sdfGlyphSize={64}
        fontSize={0.34}
        color="#E8E6E1"
        anchorX="center"
      >
        {siteConfig.contact.title}
      </Text>

      {/* Clean flat 3D backing plate — no slanted side panels */}
      <mesh position={[0, -0.05, -0.06]}>
        <boxGeometry args={[3.5, 2.25, 0.04]} />
        <meshStandardMaterial color="#0A1020" metalness={0.35} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.075, -0.035]}>
        <boxGeometry args={[3.5, 0.015, 0.01]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0, -1.175, -0.035]}>
        <boxGeometry args={[3.5, 0.015, 0.01]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.18} />
      </mesh>

      {/* Floating HTML Form Plate — hidden until camera is in place, then fades in */}
      {!isCinematic && formReady && (
        <Html
          transform
          distanceFactor={4.2}
          position={[0, -0.05, 0.02]}
          className="w-[330px] select-none"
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
              className="space-y-3.5 bg-[#07070A]/95 p-5 text-[#E8E6E1]"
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
      )}

      {/* Minimal Footer Line anchored at the bottom of the final Contact stop */}
      <Text
        position={[0, -1.65, 0]}
        font="/fonts/sans.woff"
        sdfGlyphSize={64}
        fontSize={0.09}
        letterSpacing={0.18}
        color="#8A93A6"
        anchorX="center"
      >
        {siteConfig.footer.note.toUpperCase()}
      </Text>
    </group>
  );
}
