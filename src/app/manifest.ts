import { type MetadataRoute } from "next";
import { UI_MESSAGES } from "@/lib/ui-messages";

// iOS Safari는 홈 화면에 추가한 웹 앱에서만 웹 푸시를 받을 수 있다.
// shortcut: 앱 아이콘 이미지가 아직 없어 favicon만 쓴다. 192·512px 아이콘이 오면 icons에 추가한다.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: UI_MESSAGES.serviceName,
    short_name: UI_MESSAGES.serviceName,
    start_url: "/",
    display: "standalone",
    // 매니페스트는 CSS 변수를 못 읽어 토큰 값(background-neutral-primary, surface-brand-primary)을 그대로 쓴다.
    background_color: "#ffffff",
    theme_color: "#ed660c",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
}
