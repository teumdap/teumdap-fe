import { Suspense } from "react";
import { PageSkeleton } from "@/components/common/loading-skeleton";
import { MY_SURVEY_MESSAGES } from "@/features/my-survey/my-survey-messages";
import { ReclaimDetail } from "@/features/my-survey/reclaim-detail";
import { requireRouteId } from "@/lib/route-params";

async function ReclaimDetailRoute({ params }: PageProps<"/my-survey/reclaims/[reportId]">) {
  const { reportId } = await params;
  return <ReclaimDetail reportId={requireRouteId(reportId)} />;
}

export default function ReclaimDetailPage(props: PageProps<"/my-survey/reclaims/[reportId]">) {
  return (
    <Suspense fallback={<PageSkeleton label={MY_SURVEY_MESSAGES.reclaimDetail.loading} />}>
      <ReclaimDetailRoute {...props} />
    </Suspense>
  );
}
