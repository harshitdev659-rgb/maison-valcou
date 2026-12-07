interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline';
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  children,
  className = '',
  ...props
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center gap-3 px-6 py-3.5 font-mono-tech text-[11px] transition-colors duration-200 cursor-pointer select-none';

  const variantStyles = {
    primary: 'bg-[#C8BFA8] text-[#2A0D12] hover:bg-[#EDE6DA] border border-[#C8BFA8]',
    outline:
      'bg-transparent text-[#EDE6DA] border border-[rgba(200,191,168,0.35)] hover:border-[#D9552B]',
  };

  return (
    <button className={`${baseStyles} ${variantStyles[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
