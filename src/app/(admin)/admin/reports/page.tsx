import { Suspense } from "react";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { ADMIN_MESSAGES } from "@/features/admin/admin-messages";
import { AdminReports } from "@/features/admin/admin-reports";

// 클라이언트 인증·권한 확인 전에는 이 페이지를 렌더링하지 않는다.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<LoadingSpinner label={ADMIN_MESSAGES.reports.loading} />}>
      <AdminReports />
    </Suspense>
  );
}
