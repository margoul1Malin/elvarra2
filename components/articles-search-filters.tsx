'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface ArticlesSearchFiltersProps {
  categories: Category[];
  initialSearch?: string;
  initialCategory?: string;
  initialSort?: string;
}

const chipBase =
  'rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]';
const chipActive = 'border-[#071A31] bg-[#071A31] text-[#FCFBF8]';
const chipInactive = 'border-[#071A31]/30 text-[#071A31] hover:border-[#071A31] hover:bg-[#071A31]/5';

export default function ArticlesSearchFilters({
  categories,
  initialSearch = '',
  initialCategory = '',
  initialSort = 'date',
}: ArticlesSearchFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState(initialSort);

  const updateURL = useCallback((updates: { search?: string; category?: string; sort?: string }) => {
    const params = new URLSearchParams(searchParams);

    // Utiliser les valeurs mises à jour ou les valeurs actuelles
    const newSearch = updates.search !== undefined ? updates.search : searchTerm;
    const newCategory = updates.category !== undefined ? updates.category : selectedCategory;
    const newSort = updates.sort !== undefined ? updates.sort : sortBy;

    if (newSearch) {
      params.set('search', newSearch);
    } else {
      params.delete('search');
    }

    if (newCategory) {
      params.set('category', newCategory);
    } else {
      params.delete('category');
    }

    if (newSort) {
      params.set('sort', newSort);
    } else {
      params.delete('sort');
    }

    // Reset to first page when filters change
    params.delete('page');

    // scroll: false => la page ne remonte pas en haut à chaque frappe
    router.push(`/ressources?${params.toString()}`, { scroll: false });
  }, [router, searchParams, searchTerm, selectedCategory, sortBy]);

  // Debounce pour la recherche en temps réel
  useEffect(() => {
    // Rien à faire si la saisie correspond déjà à l'URL (évite une navigation au chargement
    // qui ferait retomber la pagination sur la page 1)
    if (searchTerm === (searchParams.get('search') ?? '')) return;

    const timer = setTimeout(() => {
      updateURL({ search: searchTerm });
    }, 200);

    return () => clearTimeout(timer);
  }, [searchTerm]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    updateURL({ category });
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
    updateURL({ sort });
  };

  return (
    <div className="rounded-xl border border-[#071A31]/15 bg-white p-5 shadow-xl sm:p-8">
      {/* Recherche */}
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="article-search" className="sr-only">
          Rechercher un article
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#071A31]/50"
          />
          <input
            id="article-search"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher un article…"
            autoComplete="off"
            className="w-full rounded-md border border-[#071A31]/25 bg-[#FCFBF8] py-3.5 pl-12 pr-12 text-base text-[#071A31] placeholder:text-[#071A31]/45 focus:border-[#071A31] focus:outline-none focus:ring-2 focus:ring-[#071A31]/25"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#071A31]/60 transition hover:text-[#071A31] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#071A31]"
              aria-label="Effacer la recherche"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_auto] lg:gap-10">
        {/* Catégories */}
        <div>
          <p id="filter-categories" className="text-sm font-semibold text-[#071A31]/70">
            Catégories
          </p>
          <div role="group" aria-labelledby="filter-categories" className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={selectedCategory === ''}
              onClick={() => handleCategoryChange('')}
              className={`${chipBase} ${selectedCategory === '' ? chipActive : chipInactive}`}
            >
              Toutes
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={selectedCategory === category.id}
                onClick={() => handleCategoryChange(category.id)}
                className={`${chipBase} ${selectedCategory === category.id ? chipActive : chipInactive}`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Tri */}
        <div>
          <p id="filter-sort" className="text-sm font-semibold text-[#071A31]/70">
            Tri
          </p>
          <div
            role="group"
            aria-labelledby="filter-sort"
            className="mt-3 inline-flex overflow-hidden rounded-md border border-[#071A31]/30"
          >
            {[
              { value: 'date', label: 'Plus récent' },
              { value: 'rating', label: 'Mieux notés' },
              { value: 'title', label: 'Alphabétique' },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={sortBy === option.value}
                onClick={() => handleSortChange(option.value)}
                className={`px-4 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#071A31] ${
                  sortBy === option.value
                    ? 'bg-[#071A31] text-[#FCFBF8]'
                    : 'text-[#071A31] hover:bg-[#071A31]/5'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}