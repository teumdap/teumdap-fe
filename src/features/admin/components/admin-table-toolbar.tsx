"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { ADMIN_MESSAGES } from "@/features/admin/admin-messages";
import { createTableTsv, type TableCopyColumn } from "@/features/admin/lib/table-copy";
import { cn } from "@/lib/utils";

type AdminTableToolbarProps<Row> = {
  title?: string;
  search: { text: string; placeholder: string; onSearchChange: (searchText: string) => void };
  filter?: { label: string; checked: boolean; onFilterChange: (checked: boolean) => void };
  columns: readonly TableCopyColumn<Row>[];
  rows: readonly Row[];
};

/** @description 검색·필터는 화면에서 제어하고, 복사는 전달된 현재 표시 행만 사용한다. */
export function AdminTableToolbar<Row>({
  title,
  search,
  filter,
  columns,
  rows,
}: AdminTableToolbarProps<Row>) {
  const filterId = useId();
  const [isCopying, setCopying] = useState(false);
  async function handleCopyTable() {
    if (isCopying) return;
    setCopying(true);
    try {
      await navigator.clipboard.writeText(createTableTsv(columns, rows));
      toast.success(ADMIN_MESSAGES.copied);
    } catch {
      toast.error(ADMIN_MESSAGES.copyFailed);
    } finally {
      setCopying(false);
    }
  }
  return (
    <div
      className={cn(
        "items-center gap-3",
        title ? "grid grid-cols-[1fr_auto]" : "flex flex-wrap bg-background p-3",
      )}
    >
      {title && <h2 className="text-label-md font-bold">{title}</h2>}
      <Input
        type="search"
        size="sm"
        className={cn("h-9 w-60 rounded-sm text-label-sm", title && "col-start-1 row-start-2")}
        aria-label={search.placeholder}
        placeholder={search.placeholder}
        value={search.text}
        onChange={(event) => search.onSearchChange(event.target.value)}
      />
      {filter && (
        <div className="flex items-center gap-2">
          <Checkbox
            id={filterId}
            checked={filter.checked}
            onCheckedChange={filter.onFilterChange}
          />
          <label htmlFor={filterId} className="text-label-sm">
            {filter.label}
          </label>
        </div>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={cn("ml-auto rounded-sm text-label-sm", title && "col-start-2 row-start-1")}
        loading={isCopying}
        disabled={rows.length === 0 || columns.length === 0}
        onClick={() => void handleCopyTable()}
      >
        {ADMIN_MESSAGES.copyAll}
      </Button>
    </div>
  );
}
