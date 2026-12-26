export interface ArticleAuthor {
  _id: string;
  name: string;
  avatarUrl?: string;
}

export interface Article {
  _id: string;
  title: string;
  article?: string;
  text?: string;
  description?: string;
  img?: string;
  imageUrl?: string;
  coverUrl?: string;
  date?: string;
  createdAt: string;
  updatedAt?: string;
  rate?: number;
  savedCount?: number;
  category?:
    | {
        _id: string;
        name: string;
      }
    | string;
  ownerId?: ArticleAuthor | string;
  author?: ArticleAuthor;
  owner?: ArticleAuthor | null;
  savesCount?: number;
}

export interface ArticlesPageData {
  page: number;
  perPage: number;
  totalArticles: number;
  totalPages: number;
  articles: Article[];
}

export interface ArticlesResponse {
  status: number;
  message: string;
  data: ArticlesPageData;
}
