"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Search, X, Loader2 } from "lucide-react";

interface AutocompleteOption {
  id: string;
  name: string;
  slug?: string;
  [key: string]: unknown;
}

interface AutocompleteInputProps {
  resource: string;
  placeholder?: string;
  value?: AutocompleteOption | null;
  onChange?: (option: AutocompleteOption | null) => void;
  extraParams?: Record<string, string>;
  className?: string;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  renderOption?: (option: AutocompleteOption) => React.ReactNode;
}

export function AutocompleteInput({
  resource,
  placeholder = "Rechercher...",
  value,
  onChange,
  extraParams,
  className = "",
  label,
  required,
  disabled = false,
  renderOption,
}: AutocompleteInputProps) {
  const [query, setQuery] = useState(value?.name ?? "");
  const [options, setOptions] = useState<AutocompleteOption[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Keep stable refs to callbacks so effects don't re-trigger on every render
  const onChangeRef = useRef(onChange);
  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  useEffect(() => {
    setQuery(value?.name ?? "");
  }, [value]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const search = useCallback(
    async (q: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ q, ...extraParams });
        const res = await fetch(`/api/taxonomy/${resource}?${params}`);
        if (!res.ok) return;
        const json = await res.json();
        setOptions(json.data ?? []);
        setOpen(true);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    },
    [resource, extraParams]
  );

  // Keep a stable ref to search so the countryId effect always uses the latest version
  const searchRef = useRef(search);
  useEffect(() => { searchRef.current = search; }, [search]);

  // Auto-fetch + reset when countryId changes (e.g. user selects a country → cities reload)
  const countryId = extraParams?.countryId;
  const prevCountryIdRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (countryId === prevCountryIdRef.current) return;
    prevCountryIdRef.current = countryId;
    // Reset visual state
    setQuery("");
    setOptions([]);
    setOpen(false);
    onChangeRef.current?.(null);
    // Pre-fetch city list for the new country
    if (countryId) {
      searchRef.current("");
    }
  }, [countryId]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const q = e.target.value;
    setQuery(q);
    if (!q) {
      onChange?.(null);
      setOptions([]);
      setOpen(false);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(q), 250);
  }

  function handleSelect(option: AutocompleteOption) {
    setQuery(option.name);
    onChange?.(option);
    setOpen(false);
  }

  function handleClear() {
    setQuery("");
    onChange?.(null);
    setOptions([]);
    setOpen(false);
  }

  function handleFocus() {
    if (options.length > 0) {
      // Already pre-fetched — just open the dropdown
      setOpen(true);
    } else if (!query) {
      search("");
    }
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-foreground mb-1.5">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        <Search size={15} className="absolute left-3 text-muted-foreground pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={handleFocus}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={`w-full pl-9 pr-8 py-2 text-sm border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-muted/30 transition`}
        />
        {loading ? (
          <Loader2 size={14} className="absolute right-3 text-accent animate-spin" />
        ) : query && !disabled ? (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 text-muted-foreground hover:text-foreground"
          >
            <X size={14} />
          </button>
        ) : null}
      </div>

      {/* Loading hint below input — visible before user clicks */}
      {loading && (
        <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1.5">
          <Loader2 size={11} className="animate-spin shrink-0" />
          Chargement des villes…
        </p>
      )}

      {open && options.length > 0 && (
        <ul className="absolute z-50 w-full mt-1 bg-card border rounded-lg shadow-lg overflow-auto max-h-60">
          {options.map((option) => (
            <li key={option.id}>
              <button
                type="button"
                onClick={() => handleSelect(option)}
                className="w-full px-4 py-2.5 text-left text-sm hover:bg-muted/50 transition-colors text-foreground"
              >
                {renderOption ? renderOption(option) : option.name}
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && !loading && options.length === 0 && query && (
        <div className="absolute z-50 w-full mt-1 bg-card border rounded-lg shadow-lg px-4 py-3 text-sm text-muted-foreground">
          Aucun résultat pour « {query} »
        </div>
      )}
    </div>
  );
}
