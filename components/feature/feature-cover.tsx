import type { CSSProperties, ReactNode } from "react";

export function FeatureCoverFrame({
  artwork,
  caption,
  eyebrow,
  kickoff,
  venue,
  children,
  className,
  labelledBy,
  style,
}: {
  artwork: ReactNode;
  caption: string;
  eyebrow: string;
  kickoff: ReactNode;
  venue: string;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
  style?: CSSProperties;
}) {
  return (
    <section className={className ? `feature-cover ${className}` : "feature-cover"} aria-labelledby={labelledBy} style={style}>
      <figure className="feature-cover__art">
        {artwork}
        <span className="feature-cover__scrim" aria-hidden="true" />
        <figcaption className="feature-cover__caption">{caption}</figcaption>
      </figure>
      <div className="feature-cover__inner">
        <p className="eyebrow feature-cover__eyebrow">{eyebrow}</p>
        <p className="feature-cover__kickoff">{kickoff}</p>
        <p className="feature-cover__venue">{venue}</p>
        {children}
      </div>
    </section>
  );
}

export function FeatureCoverActions({
  primary,
  secondary,
}: {
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
}) {
  return (
    <div className="feature-cta">
      <a className="feature-cta__primary" href={primary.href}>{primary.label}</a>
      <a className="feature-cta__secondary" href={secondary.href}>{secondary.label}</a>
    </div>
  );
}
