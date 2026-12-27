import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ADMIN_HELP_TIME_MESSAGES as MESSAGES } from "@/features/admin/admin-help-time-messages";
import {
  type AdminHelpTimeTransaction,
  getHelpTimeTypeLabel,
} from "@/features/admin/lib/admin-help-time";
import { formatAdminDateTime } from "@/features/admin/lib/admin-report";

export function AdminHelpTimeTable({ transactions }: { transactions: AdminHelpTimeTransaction[] }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line-subtle">
      <Table aria-label={MESSAGES.listTitle}>
        <TableHeader className="bg-(--background-neutral-secondary)">
          <TableRow>
            {Object.entries(MESSAGES.columns).map(([column, label]) => (
              <TableHead key={column} className={column === "minutes" ? "text-right" : undefined}>
                {label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((transaction, index) => (
            // 원장 API에 식별자가 없고 동일 시각·종류의 행도 있어 조회 순서를 키로 쓴다.
            <TableRow key={index}>
              <TableCell>{formatAdminDateTime(transaction.createdAt)}</TableCell>
              <TableCell className="wrap-break-word whitespace-normal">
                {getHelpTimeTypeLabel(transaction)}
              </TableCell>
              <TableCell className="wrap-break-word whitespace-normal">
                {transaction.from}
              </TableCell>
              <TableCell className="wrap-break-word whitespace-normal">{transaction.to}</TableCell>
              <TableCell className="text-right tabular-nums">
                {transaction.minutes.toLocaleString("ko-KR")}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
