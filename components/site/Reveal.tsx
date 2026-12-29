import { ReactNode } from 'react';

/**
 * Layout wrapper kept for API compatibility with existing pages.
 *
 * Earlier this component faded content in with framer-motion `whileInView` (initial opacity 0).
 * That hid whole sections whenever animations were paused, JavaScript failed to run, or the
 * observer did not fire (for example in preview/print contexts). Content must always be visible,
 * so the reveal effect is intentionally not applied anymore.
 */
export default function Reveal({
  children,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return <div className={className}>{children}</div>;
}
