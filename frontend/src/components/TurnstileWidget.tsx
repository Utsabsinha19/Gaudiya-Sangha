import React, { useEffect, useRef } from 'react';
import { ShieldCheck } from 'lucide-react';

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
          theme?: 'light' | 'dark' | 'auto';
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

interface TurnstileWidgetProps {
  onVerify: (token: string) => void;
  onExpire?: () => void;
  resetKey?: number;
}

export const TurnstileWidget: React.FC<TurnstileWidgetProps> = ({
  onVerify,
  onExpire,
  resetKey = 0,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const siteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim();
  const isConfigured = Boolean(siteKey) && siteKey !== '1x00000000000000000000AA';

  useEffect(() => {
    if (!isConfigured) {
      onVerify('local-dev-verified');
      return;
    }

    let mounted = true;
    const tryRender = () => {
      if (!mounted || !containerRef.current || !window.turnstile || widgetIdRef.current) return;
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: 'light',
        callback: (token: string) => onVerify(token),
        'expired-callback': () => onExpire?.(),
        'error-callback': () => onExpire?.(),
      });
    };

    tryRender();
    const timer = window.setInterval(() => {
      if (window.turnstile && !widgetIdRef.current) {
        tryRender();
      }
      if (widgetIdRef.current) {
        window.clearInterval(timer);
      }
    }, 300);

    return () => {
      mounted = false;
      window.clearInterval(timer);
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [isConfigured, siteKey, onVerify, onExpire]);

  useEffect(() => {
    if (resetKey > 0 && widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
    }
  }, [resetKey]);

  if (!isConfigured) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-[#FDFBF7] border border-[#B88B3A]/30 text-xs text-[#5E5852]">
        <ShieldCheck className="w-4 h-4 text-[#B88B3A] shrink-0" />
        <span>Turnstile verification active on production domain</span>
      </div>
    );
  }

  return <div ref={containerRef} className="min-h-[65px] max-w-full overflow-x-auto" />;
};
