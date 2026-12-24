"use client";

import { useEffect, useRef, useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { cn } from "@/lib/cn";

type EdgeState = { atStart: boolean; atEnd: boolean };

/** Tracks whether a horizontal Swiper is at its start/end edge and whether it is actively scrolling. */
export function useSwiperEdgeFade() {
  const [edgeState, setEdgeState] = useState<EdgeState>({
    atStart: true,
    atEnd: false,
  });
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  function markScrolling() {
    if (!mountedRef.current) return;
    setIsScrolling(true);
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = window.setTimeout(() => {
      setIsScrolling(false);
      scrollTimerRef.current = null;
    }, 150);
  }

  function syncEdges(swiper: SwiperInstance) {
    setEdgeState((prev) =>
      prev.atStart === swiper.isBeginning && prev.atEnd === swiper.isEnd
        ? prev
        : { atStart: swiper.isBeginning, atEnd: swiper.isEnd },
    );
  }

  return {
    edgeState,
    isScrolling,
    swiperEdgeProps: {
      onSwiper: (swiper: SwiperInstance) => {
        mountedRef.current = true;
        syncEdges(swiper);
      },
      onSlideChange: syncEdges,
      onProgress: syncEdges,
      onReachBeginning: syncEdges,
      onReachEnd: syncEdges,
      onFromEdge: syncEdges,
      onSetTranslate: markScrolling,
      onSliderMove: markScrolling,
      onTouchStart: markScrolling,
    },
  };
}

/** Left/right gradient fade overlays for horizontal Swiper strips (placed inside a `relative` wrapper). */
export function SwiperEdgeFades({ edgeState }: { edgeState: EdgeState }) {
  return (
    <>
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-0 bottom-2.5 left-0 z-[2] w-10 bg-gradient-to-r from-page to-transparent transition-opacity duration-200",
          edgeState.atStart ? "opacity-0" : "opacity-100",
        )}
      />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-0 right-0 bottom-2.5 z-[2] w-10 bg-gradient-to-l from-page to-transparent transition-opacity duration-200",
          edgeState.atEnd ? "opacity-0" : "opacity-100",
        )}
      />
    </>
  );
}
