"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  findPage,
  getFindPageInfiniteQueryKey,
  getHasUnreadQueryKey,
  useFindPageInfinite,
  useMarkRead,
} from "@/api/generated/endpoints/notification/notification";
import { type Notification, parseNotificationPage } from "@/features/notification/lib/notification";

type NotificationsData = { notifications: Notification[]; hasNextPage: boolean };

export function useNotifications() {
  return useFindPageInfinite<NotificationsData, Error>(undefined, {
    query: {
      initialPageParam: undefined,
      queryFn: async ({ pageParam, signal }) => {
        const response = await findPage({ cursor: pageParam }, { signal });
        // 잘못된 페이지가 캐시에 들어가면 다음 커서와 재시도가 깨진다.
        parseNotificationPage(response);
        return response;
      },
      getNextPageParam: (lastPage) => {
        const pageInfo = lastPage.data?.pageInfo;
        return pageInfo?.hasNext && pageInfo.nextCursor ? Number(pageInfo.nextCursor) : undefined;
      },
      select: (response) => ({
        notifications: response.pages.flatMap((page) => parseNotificationPage(page).content),
        hasNextPage: response.pages.at(-1)?.data?.pageInfo?.hasNext ?? false,
      }),
      refetchOnMount: "always",
    },
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMarkRead<Error>({
    mutation: {
      retry: false,
      onSettled: () =>
        Promise.all([
          queryClient.invalidateQueries({ queryKey: getFindPageInfiniteQueryKey() }),
          queryClient.invalidateQueries({ queryKey: getHasUnreadQueryKey() }),
        ]),
    },
  });
}
