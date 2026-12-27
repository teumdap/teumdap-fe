import { Suspense } from "react";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { AdminSeedSurveys } from "@/features/admin/admin-seed-surveys";
import { UI_MESSAGES } from "@/lib/ui-messages";

// 클라이언트 인증·권한 확인 전에는 이 페이지를 렌더링하지 않는다.
export const instant = false;
export default function Page() {
  return (
    <Suspense fallback={<LoadingSpinner label={UI_MESSAGES.loading} />}>
      <AdminSeedSurveys />
    </Suspense>
  );
}
