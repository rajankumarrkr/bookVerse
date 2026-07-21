export interface PaginationQuery {
  page?: string;
  limit?: string;
}

export interface PaginationResult {
  page: number;
  limit: number;
  skip: number;
  totalPages: number;
  totalDocs: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export const getPagination = (
  query: PaginationQuery,
  totalDocs: number
): PaginationResult => {
  const page = Math.max(1, parseInt(query.page || '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt(query.limit || '20', 10)));
  const skip = (page - 1) * limit;
  const totalPages = Math.ceil(totalDocs / limit);

  return {
    page,
    limit,
    skip,
    totalPages,
    totalDocs,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

export const paginationResponse = (pagination: PaginationResult) => ({
  page: pagination.page,
  limit: pagination.limit,
  totalPages: pagination.totalPages,
  totalDocs: pagination.totalDocs,
  hasNextPage: pagination.hasNextPage,
  hasPrevPage: pagination.hasPrevPage,
});
