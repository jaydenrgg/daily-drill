/**
 * Daily Drill Pro: the paid tier. Today's drill, sharing, streaks and
 * challenges stay free forever, because they are what makes the site spread.
 * Pro sells depth: the full archive, practice by category and detailed stats.
 *
 * Payments are not wired up yet. To start taking money without a backend,
 * create a Stripe Payment Link and put it in web/.env as VITE_CHECKOUT_URL.
 * Until then the Pro button points to VITE_WAITLIST_URL (e.g. a Tally form).
 *
 * Real unlocking needs a server that verifies the payment (Stripe webhook or
 * RevenueCat Web Billing into Supabase). See web/README.md.
 */

export const PRICES = { monthly: 4.99, yearly: 29.99 } as const;

/** Past drills a free player can open from the archive. */
export const FREE_ARCHIVE_DAYS = 3;

export const CHECKOUT_URL: string | undefined = import.meta.env.VITE_CHECKOUT_URL || undefined;
export const WAITLIST_URL: string | undefined = import.meta.env.VITE_WAITLIST_URL || undefined;

/**
 * Whether this browser has Pro. For now this is a developer switch only: run
 * `localStorage.setItem('dailydrill:pro', '1')` in the dev console while using
 * `npm run dev`. It is ignored on the live site, so nobody can unlock it there.
 */
export function isPro(): boolean {
  if (!import.meta.env.DEV) return false;
  try {
    return localStorage.getItem('dailydrill:pro') === '1';
  } catch {
    return false;
  }
}
