export interface Author {
  _id: string;
  name: string;
  avatarUrl: string | null;
  articlesAmount: number;
}

export interface AuthorsPage {
  users: Author[];
  page: number;
  perPage: number;
  totalUsers: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface AuthorsResponse {
  status: number;
  message: string;
  data: AuthorsPage;
}
