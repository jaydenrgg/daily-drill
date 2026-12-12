import { useCallback, useEffect, useState } from 'react';

export function useToast(): [string | null, (msg: string) => void] {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const id = window.setTimeout(() => setMsg(null), 2200);
    return () => window.clearTimeout(id);
  }, [msg]);
  return [msg, useCallback((m: string) => setMsg(m), [])];
}

export function Toast({ message }: { message: string | null }) {
  return message ? (
    <div className="toast" role="status">
      {message}
    </div>
  ) : null;
}
