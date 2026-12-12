/**
 * Counting what matters for growth: how many people finish, share, and arrive
 * from a challenge link. It calls Plausible (privacy-friendly, no cookie
 * banner needed) if its script is on the page, and does nothing otherwise.
 */
declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, string | number> }) => void;
  }
}

export type EventName =
  | 'drill_start'
  | 'drill_finish'
  | 'share_text'
  | 'share_image'
  | 'challenge_create'
  | 'challenge_open'
  | 'pro_view'
  | 'pro_click';

export function track(event: EventName, props?: Record<string, string | number>): void {
  window.plausible?.(event, props ? { props } : undefined);
}
