export type FilterSortOption = 'latest' | 'oldest' | 'relevant';

export interface PaginationOptions {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
}

export interface SearchOptions {
  searchTerm: string;
  searchFields: string[];
}

// FavoriteItem interface is defined in FavoritesContext.tsx
// to avoid circular dependencies and keep it close to its usage
