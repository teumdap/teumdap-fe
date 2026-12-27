import { Switch } from "@/components/ui/switch";

export function NotificationToggleRow({
  id,
  label,
  notificationEnabled,
  disabled,
  onChangeNotificationEnabled,
}: {
  id: string;
  label: string;
  notificationEnabled: boolean;
  disabled: boolean;
  onChangeNotificationEnabled: (nextEnabled: boolean) => void;
}) {
  return (
    <div className="flex min-h-control-lg items-center justify-between gap-3 border-b border-line-subtle p-3">
      <label htmlFor={id} className="text-label-lg">
        {label}
      </label>
      <Switch
        id={id}
        checked={notificationEnabled}
        disabled={disabled}
        onCheckedChange={onChangeNotificationEnabled}
        className="border-2 [--switch-height:--spacing(6)] [--switch-thumb-offset:--spacing(4)] [--switch-width:--spacing(10)] **:data-[slot=switch-thumb]:size-5 data-unchecked:bg-(--surface-neutral-primary-pressed)"
      />
    </div>
  );
}
