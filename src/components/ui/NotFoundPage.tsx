import { siteConfig } from '../../data/siteConfig';
import { MagneticButton } from './MagneticButton';

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#07070A] px-6 text-center text-[#E8E6E1]">
      <div className="max-w-md border border-[#D4A27F]/35 bg-[#0A0D18]/80 p-8 md:p-10">
        <p className="font-mono-tech text-[11px] tracking-[0.22em] text-[#D4A27F]">
          {siteConfig.notFound.eyebrow}
        </p>
        <h1 className="mt-3 font-editorial text-4xl text-[#E8E6E1] md:text-5xl">
          404 · {siteConfig.notFound.title}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#8A93A6]">
          {siteConfig.notFound.body}
        </p>
        <div className="mt-7 flex justify-center">
          <MagneticButton
            onClick={() => {
              window.location.href = '/';
            }}
            className="min-h-[44px] rounded-full border border-[#D4A27F] bg-transparent px-7 py-3 font-mono-tech text-[11px] text-[#E8E6E1] hover:bg-[#D4A27F] hover:text-[#07070A]"
          >
            {siteConfig.notFound.ctaLabel}
          </MagneticButton>
        </div>
      </div>
    </main>
  );
}
