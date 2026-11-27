interface MiExpressLogoProps {
  inverse?: boolean;
  compact?: boolean;
  className?: string;
}

export function MiExpressLogo({ inverse = false, compact = false, className = "" }: MiExpressLogoProps) {
  const wordColor = inverse ? "text-primary-foreground" : "text-brand-navy";

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} aria-label="Mi-Express">
      <svg className="size-10 shrink-0" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path
          d="M6.5 36.5V11.5l10.6 14.2 6.9-9.3 7.1 9.3 10.4-14.2v25"
          className={inverse ? "stroke-primary-foreground" : "stroke-brand-navy"}
          strokeWidth="4.2"
          strokeLinecap="square"
          strokeLinejoin="round"
        />
        <path
          d="M24 37h16m0 0-5.2-5.2M40 37l-5.2 5.2"
          className="stroke-brand-orange"
          strokeWidth="3.4"
          strokeLinecap="square"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className={`font-display text-[1.45rem] font-bold ${wordColor}`}>
            Mi<span className="text-brand-orange">-</span>Express
          </span>
          <span className={`mt-1 text-[0.62rem] font-semibold uppercase tracking-normal ${inverse ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
            Moving Your World Closer
          </span>
        </span>
      )}
    </span>
  );
}