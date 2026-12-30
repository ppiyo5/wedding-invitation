/* Kakao Maps SDK loader. Same JavaScript key as KakaoTalk share; the site's domain must be
   registered under that key and 카카오맵 switched ON in Kakao Developers. */
interface LatLng {
  readonly _latLng?: never;
}
export interface KakaoMap {
  relayout(): void;
  setCenter(position: LatLng): void;
  addControl(control: object, position: number): void;
}
export interface KakaoMaps {
  load(callback: () => void): void;
  LatLng: new (lat: number, lng: number) => LatLng;
  Map: new (
    container: HTMLElement,
    options: { center: LatLng; level: number; draggable: boolean; scrollwheel: boolean },
  ) => KakaoMap;
  Marker: new (options: { map: KakaoMap; position: LatLng; title: string }) => object;
  ZoomControl: new () => object;
  ControlPosition: { RIGHT: number };
}
declare global {
  interface Window {
    kakao?: { maps?: KakaoMaps };
  }
}

let pending: Promise<KakaoMaps> | undefined;

export function loadKakaoMaps(): Promise<KakaoMaps> {
  pending ??= new Promise<KakaoMaps>((resolve, reject) => {
    const key = import.meta.env.VITE_KAKAO_JS_KEY as string | undefined;
    if (!key) {
      reject(new Error("VITE_KAKAO_JS_KEY is not set"));
      return;
    }
    const script = document.createElement("script");
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(key)}&autoload=false`;
    script.async = true;
    script.onload = () => {
      const maps = window.kakao?.maps;
      if (maps) maps.load(() => resolve(maps));
      else reject(new Error("Kakao Maps SDK is unavailable"));
    };
    script.onerror = () =>
      reject(new Error("Kakao Maps SDK was refused: check the key, its registered domain, and that 카카오맵 is ON"));
    document.head.appendChild(script);
  });
  return pending;
}
