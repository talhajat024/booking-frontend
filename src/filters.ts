export const PRICE_RANGES = [
    { id: "any", label: "Any Price", min: null, max: null },
    { id: "u25", label: "Under $25", min: null, max: 25 },
    { id: "25-50", label: "$25 – $50", min: 25, max: 50 },
    { id: "50-100", label: "$50 – $100", min: 50, max: 100 },
    { id: "100+", label: "$100+", min: 100, max: null },
] as const;

export const RATING_OPTIONS = [
    { value: "", label: "Any Rating" },
    { value: "4", label: "4+ & Up" },
    { value: "3", label: "3+ & Up" },
    { value: "2", label: "2+ & up" },
] as const;

export const SORT_OPTIONS = [
    { value: "popular", label: "Most Popular" },
    { value: "rating", label: "Highest Rated" },
    { value: "price_asc", label: "Price: Low to High" },
    { value: "price_desc", label: "Price: High to Low" },
    { value: "newest", label: "Newest" },
] as const;
