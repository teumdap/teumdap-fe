import { AppHeader } from "@/components/common/app-header";
import { CurrentHelpTime } from "@/components/domain/current-help-time";
import { NotificationBell } from "@/components/domain/notification-bell";
import { SignupBenefitDialog } from "@/features/home/components/signup-benefit-dialog";
import { Home } from "@/features/home/home";

export default function HomePage() {
  return (
    <>
      <AppHeader
        variant="home"
        rightSlot={
          <>
            <CurrentHelpTime />
            <NotificationBell />
          </>
        }
      />
      <Home />
      <SignupBenefitDialog />
    </>
  );
}
