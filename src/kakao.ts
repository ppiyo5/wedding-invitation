/* KakaoTalk share. The JavaScript key comes from VITE_KAKAO_JS_KEY (.env locally,
   a repository Variable in GitHub Actions); without it the SDK is never loaded. */
interface KakaoSdk {
  init(key: string): void;
  isInitialized(): boolean;
  Share: { sendCustom(settings: { templateId: number }): unknown };
}
declare global {
  interface Window {
    Kakao?: KakaoSdk;
  }
}

const SDK_URL = "https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js";
/* Changes with every SDK version: update together with SDK_URL. */
const SDK_INTEGRITY =
  "sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj";
/* Message template from Kakao Developers (메시지 템플릿): its text, image, buttons and links
   are edited there, not here. Must belong to the same app as the JavaScript key. */
const TEMPLATE_ID = 138462;

let requested = false;

/* Load ahead of the tap: the share window must open inside the click itself,
   or browsers block it as a popup. */
export function loadKakao(): void {
  const key = import.meta.env.VITE_KAKAO_JS_KEY as string | undefined;
  if (!key || requested) return;
  requested = true;
  const script = document.createElement("script");
  script.src = SDK_URL;
  script.integrity = SDK_INTEGRITY;
  script.crossOrigin = "anonymous";
  script.async = true;
  script.onload = () => {
    try {
      if (!window.Kakao?.isInitialized()) window.Kakao?.init(key);
    } catch (err) {
      console.error("Kakao SDK init failed", err);
    }
  };
  script.onerror = () => {
    requested = false;
    script.remove();
  };
  document.head.appendChild(script);
}

/* Returns false when the SDK is unavailable, so the caller can fall back. */
export function shareKakao(): boolean {
  const kakao = window.Kakao;
  try {
    if (!kakao?.isInitialized()) return false;
    kakao.Share.sendCustom({ templateId: TEMPLATE_ID });
    return true;
  } catch (err) {
    console.error("Kakao share failed", err);
    return false;
  }
}
