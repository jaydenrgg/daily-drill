/**
 * A tiny hash router. Pages live after the "#" (e.g. /#/archive), which works
 * on any static host, GitHub Pages included, with no server rules.
 */
import { useEffect, useState } from 'react';

export type Route =
  | { page: 'home' }
  | { page: 'play'; date: string }
  | { page: 'archive' }
  | { page: 'stats' }
  | { page: 'pro' }
  | { page: 'about' };

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [first, second] = parts;
  if (first === 'play' && second && /^\d{4}-\d{2}-\d{2}$/.test(second))
    return { page: 'play', date: second };
  if (first === 'archive' || first === 'stats' || first === 'pro' || first === 'about')
    return { page: first };
  return { page: 'home' };
}

export function href(route: Route): string {
  return route.page === 'home'
    ? '#/'
    : route.page === 'play'
      ? `#/play/${route.date}`
      : `#/${route.page}`;
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
