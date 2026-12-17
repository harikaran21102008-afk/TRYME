const THEME_COLORS = {
  light: {
    bracket: '#1c1815',
    check: '#0f766e',
    wordmark: 'text-[#1c1815]',
    subtext: 'text-[#54493f]',
  },
  dark: {
    bracket: '#faf6ef',
    check: '#5eead4',
    wordmark: 'text-[#faf6ef]',
    subtext: 'text-[#faf6ef]/70',
  },
  mono: {
    bracket: 'currentColor',
    check: 'currentColor',
    wordmark: 'text-current',
    subtext: 'text-current opacity-75',
  },
};

export function ScopeGuardLogoMark({
  size = 32,
  theme = 'light',
  className = '',
}) {
  const palette = THEME_COLORS[theme] || THEME_COLORS.light;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Left & right scope brackets framing exact bounds */}
      <path
        d="M12.5 6H6.5V26H12.5"
        stroke={palette.bracket}
        strokeWidth="2.35"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M19.5 6H25.5V26H19.5"
        stroke={palette.bracket}
        strokeWidth="2.35"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Verified confirmation tick anchored inside the scope brackets */}
      <path
        d="M11.5 16.5L14.8 19.8L21 12.6"
        stroke={palette.check}
        strokeWidth="2.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function ScopeGuardLockup({
  size = 30,
  theme = 'light',
  subtitle = null,
  headingAs = 'span',
  className = '',
}) {
  const palette = THEME_COLORS[theme] || THEME_COLORS.light;
  const HeadingTag = headingAs;

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <ScopeGuardLogoMark size={size} theme={theme} />
      <span className="flex flex-col leading-none">
        <HeadingTag
          className={`font-editorial opsz-label text-[19px] font-medium tracking-[-0.025em] ${palette.wordmark}`}
        >
          ScopeGuard
        </HeadingTag>
        {subtitle && (
          <span
            className={`mt-1 text-[11px] font-light tracking-normal ${palette.subtext}`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
