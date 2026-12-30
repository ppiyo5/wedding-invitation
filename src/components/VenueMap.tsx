import { useEffect, useRef, useState, type ReactNode } from 'react';
import { WEDDING } from '../data/wedding.ts';
import { loadKakaoMaps } from '../kakaoMap.ts';

/* Live Kakao map centred on the venue. Shows `fallback` if the SDK cannot load. */
export default function VenueMap({ fallback }: { fallback: ReactNode }) {
  const { name, lat, lng } = WEDDING.venue;
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let observer: ResizeObserver | undefined;
    loadKakaoMaps()
      .then((maps) => {
        const el = ref.current;
        if (cancelled || !el) return;
        el.replaceChildren();
        const center = new maps.LatLng(lat, lng);
        // no one-finger or wheel panning: the map must not trap page scrolling
        const map = new maps.Map(el, { center, level: 4, draggable: false, scrollwheel: false });
        new maps.Marker({ map, position: center, title: name });
        map.addControl(new maps.ZoomControl(), maps.ControlPosition.RIGHT);
        observer = new ResizeObserver(() => {
          map.relayout();
          map.setCenter(center);
        });
        observer.observe(el);
      })
      .catch((err: unknown) => {
        console.warn(err);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [lat, lng, name]);

  if (failed) return fallback;
  // isolate: keeps the SDK's own z-indexes below the floating buttons
  return <div ref={ref} className="isolate h-64 w-full" role="region" aria-label={`${name} 위치 지도`} />;
}
