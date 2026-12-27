import { Suspense } from "react";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { AdminSeedResponses } from "@/features/admin/admin-seed-responses";
import { requireRouteId } from "@/lib/route-params";
import { UI_MESSAGES } from "@/lib/ui-messages";

// 클라이언트 인증·권한 확인 전에는 이 페이지를 렌더링하지 않는다.
export const instant = false;
async function SeedResponsesRoute({ params }: PageProps<"/admin/seed-surveys/[surveyId]">) {
  const { surveyId } = await params;
  return <AdminSeedResponses surveyId={requireRouteId(surveyId)} />;
}
export default function Page(props: PageProps<"/admin/seed-surveys/[surveyId]">) {
  return (
    <Suspense fallback={<LoadingSpinner label={UI_MESSAGES.loading} />}>
      <SeedResponsesRoute {...props} />
    </Suspense>
  );
}
