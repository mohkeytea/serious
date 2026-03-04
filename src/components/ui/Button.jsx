const variants = {
  primary: 'bg-amber-400 hover:bg-amber-300 text-black font-bold shadow-[0_0_20px_rgba(251,191,36,0.3)] hover:shadow-[0_0_30px_rgba(251,191,36,0.5)]',
  secondary: 'bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/40',
  danger: 'bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30',
  ghost: 'hover:bg-white/10 text-white/70 hover:text-white',
  outline: 'border border-amber-400/50 hover:border-amber-400 text-amber-400 hover:bg-amber-400/10',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
  xl: 'px-8 py-4 text-lg',
  full: 'w-full px-5 py-4 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={`
        relative inline-flex items-center justify-center gap-2
        rounded-full tracking-wide transition-all duration-200
        disabled:opacity-50 disabled:cursor-not-allowed
        active:scale-95 cursor-pointer
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      {...props}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
}