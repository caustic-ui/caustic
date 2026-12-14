import { type JSX } from 'react';

/* The brand mark on its own, so the marketing pages do not pull in the docs shell. */

/** Minimal Polar-inspired geometric optical refraction mark for Caustic. */
export function CausticMark({ size = 18 }: { size?: number }): JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="flex-none text-text"
    >
      <path
        d="M5 5.5C9.2 7.8 9.2 16.2 5 18.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M19 5.5C14.8 7.8 14.8 16.2 19 18.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <line
        x1="12"
        y1="4.5"
        x2="12"
        y2="19.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle
        cx="12"
        cy="12"
        r="2.2"
        fill="var(--cs-color-bg)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}
