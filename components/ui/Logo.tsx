/*
 * The owner's wordmark «aly.»: his own letters, drawn as outlines over his
 * source file so they stay sharp at any size, and the cherry dot.
 *
 * The letters take the text colour of the band they stand on (ink on cream,
 * cream on black); the dot is always cherry. `drop` lets the dot fall into
 * its place as the page opens (app/tokens.css).
 */
const LETTERS = [
  'M133.5 89A133.5 136 0 1 1 133.5 361A133.5 136 0 1 1 133.5 89ZM145.3 149.5A75.5 72.8 0 1 0 145.3 295.1A75.5 72.8 0 1 0 145.3 149.5Z',
  'M227.5 98.5H292.5V272C292.5 285 301 292 313 292C317 292 321 291.6 324.5 290.8V351C312 352 300 352.4 290 352C256 351 236 339 226.5 311.7Z',
  'M339.5 .5H405.5V272C405.5 285 414 292 427 292C434 292 441 291.5 447.5 290.3V350.6C438 352 424 352.2 408 351.8C366 350 339.5 322 339.5 275Z',
  'M450.5 98.5H516.5V225C516.5 259 541 284 574 284S631.5 259 631.5 225V98.5H697.5V355C697.5 434 643 487.5 573 487.5C520 487.5 480.5 459 480.5 413C480.5 381 500 355 529.5 338C480 323 450.5 287 450.5 228ZM630.5 318C631.5 345 631 360 627 376C619 406 598 424 573.5 424C555 424 544.5 414 544.5 399C544.5 383 555 370 573 357C590 345 610 331 630.5 318Z',
];

export function Logo({ className = 'h-7 w-auto', drop = false, label = 'aly.' }: { className?: string; drop?: boolean; label?: string }) {
  return (
    <svg
      viewBox="0 0 806 488"
      className={className + (drop ? ' logo-drop' : '')}
      style={{ overflow: 'visible' }}
      role="img"
      aria-label={label}
    >
      <g fill="currentColor" fillRule="evenodd">
        {LETTERS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <circle className="logo-dot" cx="763.5" cy="306" r="42.5" fill="#651815" />
    </svg>
  );
}
