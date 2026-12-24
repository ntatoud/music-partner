const HOLLOW = "M3 21.4a4.7 3.1-24 1 0 8.6-3.8a4.7 3.1-24 1 0-8.6 3.8Z";
const STEM = "M11.9 18V2.5";
const FLAG = "M11.9 2.5c.3 4.5 6 4.6 4.2 10.5";
const SECOND_FLAG = "M11.9 7.5c.3 4.5 6 4.6 4.2 10.5";

interface NoteSignProps {
  readonly dotted: boolean;
  readonly filled?: boolean;
  readonly flags?: 0 | 1 | 2;
  readonly stem?: boolean;
}

/** A note as it is written. Drawn here, as no font of a device can be trusted with it. */
export const NoteSign = ({
  dotted,
  filled = true,
  flags = 0,
  stem = true,
}: NoteSignProps) => (
  <svg
    aria-hidden
    className="h-8 w-7"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeWidth="2"
    viewBox="0 0 21 24"
  >
    <path d={HOLLOW} fill={filled ? "currentColor" : "none"} />
    {stem && <path d={STEM} />}
    {flags > 0 && <path d={FLAG} />}
    {flags > 1 && <path d={SECOND_FLAG} />}
    {dotted && (
      <circle cx="18" cy="20.5" fill="currentColor" r="1.4" stroke="none" />
    )}
  </svg>
);
