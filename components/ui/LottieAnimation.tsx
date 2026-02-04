'use client';

import React, { useEffect, useRef } from 'react';

const LOTTIE_SCRIPT_URL = 'https://unpkg.com/lottie-web@5.12.2/build/player/lottie.min.js';

interface LottieAnimationProps {
    path: string;
    className?: string;
}

export function LottieAnimation({ path, className = '' }: LottieAnimationProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const animRef = useRef<{ destroy: () => void } | null>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const initAnimation = () => {
            const lottie = (window as unknown as {
                lottie?: {
                    loadAnimation: (opts: {
                        container: HTMLElement;
                        renderer: string;
                        loop: boolean;
                        autoplay: boolean;
                        path: string;
                    }) => { destroy: () => void };
                };
            }).lottie;
            if (!container.isConnected || !lottie || animRef.current) return;
            animRef.current = lottie.loadAnimation({
                container,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                path,
            });
        };

        let cleanupLoadListener: (() => void) | null = null;
        const existingScript = document.querySelector('script[src*="lottie-web"]');
        if (existingScript) {
            if ((window as unknown as { lottie?: unknown }).lottie) {
                initAnimation();
            } else {
                existingScript.addEventListener('load', initAnimation);
                cleanupLoadListener = () =>
                    existingScript.removeEventListener('load', initAnimation);
            }
        } else {
            const script = document.createElement('script');
            script.src = LOTTIE_SCRIPT_URL;
            script.async = true;
            script.onload = initAnimation;
            document.head.appendChild(script);
        }

        return () => {
            animRef.current?.destroy();
            animRef.current = null;
            cleanupLoadListener?.();
        };
    }, [path]);

    return <div ref={containerRef} className={className} aria-hidden />;
}

