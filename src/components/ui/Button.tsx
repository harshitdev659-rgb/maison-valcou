import { useRef } from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'dark';
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  children,
  className = '',
  onClick,
  ...props
}: ButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  };

  const handleMouseLeave = () => {
    if (btnRef.current) {
      btnRef.current.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  const baseStyles =
    'relative inline-flex items-center gap-3 px-6 py-3.5 font-mono-tech text-[11px] transition-all duration-300 ease-out cursor-pointer select-none';

  const variantStyles = {
    primary:
      'bg-[#C8BFA8] text-[#2A0D12] hover:bg-[#EDE6DA] hover:text-[#2A0D12] border border-[#C8BFA8]',
    outline:
      'bg-transparent text-[#EDE6DA] border border-[rgba(200,191,168,0.35)] hover:border-[#D9552B] hover:text-[#EDE6DA]',
    dark: 'bg-[#2A0D12] text-[#EDE6DA] border border-[#2A0D12] hover:bg-[#D9552B] hover:text-[#EDE6DA] hover:border-[#D9552B]',
  };

  return (
    <button
      ref={btnRef}
      data-magnetic
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={(e) => {
        onClick?.(e);
      }}
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
