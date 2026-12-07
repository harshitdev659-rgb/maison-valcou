import { siteConfig } from '../../data/siteConfig';

interface TestimonialsProps {
  isCinematic: boolean;
}

export function Testimonials({ isCinematic }: TestimonialsProps) {
  if (isCinematic) return null;

  return (
    <section
      id="testimonials"
      className="relative z-20 bg-[#EDE6DA] px-6 py-28 text-[#2A0D12] md:px-12"
    >
      <div className="mx-auto max-w-7xl">
        <div className="hairline-b-dark flex flex-wrap items-center justify-between gap-4 pb-5">
          <p className="font-mono-tech text-[10px] text-[#D9552B]">
            {siteConfig.testimonials.eyebrow}
          </p>
          <p className="font-mono-tech text-[10px] text-[#4A1620]">
            {siteConfig.testimonials.sublabel}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-12 md:grid-cols-3">
          {siteConfig.testimonials.items.map((item, idx) => (
            <article key={item.id} className="hairline-t-dark flex flex-col justify-between pt-6">
              <div>
                <span className="font-mono-tech text-[10px] text-[#D9552B]">
                  0{idx + 1} · {item.publication}
                </span>
                <blockquote className="mt-4 font-editorial text-xl leading-snug text-[#2A0D12]">
                  “{item.quote}”
                </blockquote>
              </div>

              <div className="mt-8">
                <p className="text-xs font-medium text-[#2A0D12]">{item.author}</p>
                <p className="font-mono-tech text-[9px] text-[#4A1620]">{item.role}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
