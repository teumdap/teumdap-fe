import { UI_MESSAGES } from "@/lib/ui-messages";

export function ExploreEmptyState() {
  return (
    <p
      role="status"
      className="flex flex-1 items-center justify-center px-page-inset py-10 text-center text-body-md text-foreground-secondary"
    >
      {UI_MESSAGES.emptyState.noMatches.title}
    </p>
  );
}
