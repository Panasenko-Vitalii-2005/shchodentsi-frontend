'use client';

import { useEffect } from 'react';
import axios from 'axios';
import { useInfiniteQuery, type QueryKey } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import type { Article, ArticleAuthor } from '@/types/article';
import type { ArticlesListPage } from '@/types/articlesList';

interface UseArticlesListOptions {
  queryKey: QueryKey;
  fetchPage: (page: number) => Promise<ArticlesListPage>;
  enabled?: boolean;
}

type ApiArticle = Article & { owner?: ArticleAuthor; savesCount?: number };

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error) && typeof error.response?.data?.message === 'string') {
    return error.response.data.message;
  }

  return 'Не вдалося завантажити статті';
}

export function useArticlesList({ queryKey, fetchPage, enabled = true }: UseArticlesListOptions) {
  const { data, error, isPending, isError, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey,
      queryFn: ({ pageParam }) => fetchPage(pageParam),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
      enabled,
      retry: 1,
    });

  useEffect(() => {
    if (error) {
      toast.error(getErrorMessage(error));
    }
  }, [error]);

  const articles = (data?.pages.flatMap((page) => page.articles) ?? []).map(
    (article: ApiArticle) => ({
      ...article,
      author: article.author ?? article.owner,
      savedCount: article.savedCount ?? article.savesCount,
    }),
  );

  return {
    articles,
    isLoading: isPending,
    isError: isError && articles.length === 0,
    isEmpty: !isPending && !isError && articles.length === 0,
    listProps: {
      articles,
      isLoading: isFetchingNextPage,
      hasMore: Boolean(hasNextPage),
      onLoadMore: () => {
        void fetchNextPage();
      },
    },
  };
}
