import { z } from "zod";
import {
  type BaseResponseAdminHelpTimeSummaryResponse,
  type BaseResponseAdminHelpTimeTransactionListResponse,
} from "@/api/generated/models";
import { ADMIN_HELP_TIME_MESSAGES as MESSAGES } from "@/features/admin/admin-help-time-messages";
import { formatAdminDateTime } from "@/features/admin/lib/admin-report";
import { type TableCopyColumn } from "@/features/admin/lib/table-copy";
import dayjs from "@/lib/dayjs";

const summarySchema = z.object({
  totalMinutes: z.number().int(),
  systemBalanceMinutes: z.number().int(),
  balanced: z.boolean(),
});
const transactionSchema = z.object({
  createdAt: z
    .string()
    .min(1)
    .refine((dateTime) => dayjs(dateTime).isValid()),
  type: z.string().min(1),
  typeName: z.string().nullish(),
  from: z.string(),
  to: z.string(),
  minutes: z.number().int().nonnegative(),
});
const transactionsSchema = z.object({ content: z.array(transactionSchema) });

export type AdminHelpTimeSummaryData = z.infer<typeof summarySchema>;
export type AdminHelpTimeTransaction = z.infer<typeof transactionSchema>;

export function parseAdminHelpTimeSummary(response: BaseResponseAdminHelpTimeSummaryResponse) {
  const result = summarySchema.safeParse(response?.data);
  if (!result.success) throw new Error("UNKNOWN_ERROR");
  return result.data;
}

export function parseAdminHelpTimeTransactions(
  response: BaseResponseAdminHelpTimeTransactionListResponse,
) {
  const result = transactionsSchema.safeParse(response?.data);
  if (!result.success) throw new Error("UNKNOWN_ERROR");
  return result.data.content;
}

export function getHelpTimeTypeLabel(
  transaction: Pick<AdminHelpTimeTransaction, "type" | "typeName">,
) {
  return transaction.typeName || transaction.type;
}

export function formatAdminMinutes(minutes: number) {
  const amount = Math.abs(minutes).toLocaleString("ko-KR");
  return `${minutes < 0 ? "−" : ""}${amount}분`;
}

export const HELP_TIME_COPY_COLUMNS = [
  {
    header: MESSAGES.columns.createdAt,
    getCellText: (transaction) => formatAdminDateTime(transaction.createdAt),
  },
  { header: MESSAGES.columns.type, getCellText: getHelpTimeTypeLabel },
  { header: MESSAGES.columns.from, getCellText: (transaction) => transaction.from },
  { header: MESSAGES.columns.to, getCellText: (transaction) => transaction.to },
  { header: MESSAGES.columns.minutes, getCellText: (transaction) => transaction.minutes },
] as const satisfies readonly TableCopyColumn<AdminHelpTimeTransaction>[];
