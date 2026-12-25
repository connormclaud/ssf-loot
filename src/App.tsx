/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  ALL_ENTRIES,
  BASE_ENTRIES,
  buildSearchCorpus,
  CHARM_ENTRIES,
  CRAFTED_ENTRIES,
  EthFilterOption,
  LootTier,
  MAGIC_ENTRIES,
  MISC_ENTRIES,
  QUICK_QUERIES,
  RARE_ENTRIES,
  SectionId,
  SECTIONS,
  SOCKET_LABELS,
  SOCKET_OPTIONS,
  SocketOption,
  TierFilterOption,
  VALID_ENTRY_IDS,
} from './data/lootGuide';
import { BasesTable } from './components/BasesTable';
import { RuleSectionTable } from './components/RuleSectionTable';

type ActiveView = 'all' | SectionId | 'watchlist';

const STORAGE_KEY = 'hell-fltr-watchlist-v1';

const SEARCH_INDEX = new Map<string, string>(
  ALL_ENTRIES.map((entry) => [entry.id, buildSearchCorpus(entry)]),
);

function loadPinnedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(
        parsed.filter(
          (item): item is string => typeof item === 'string' && VALID_ENTRY_IDS.has(item),
        ),
      );
    }
  } catch {
    // Ignore storage read errors in restricted iframe environments
  }
  return new Set();
}

export default function App() {
  const [query, setQuery] = useState('');
  const [activeView, setActiveView] = useState<ActiveView>('all');
  const [tierFilter, setTierFilter] = useState<TierFilterOption>('all');
  const [socketFilter, setSocketFilter] = useState<SocketOption | 'all'>('all');
  const [ethFilter, setEthFilter] = useState<EthFilterOption>('all');
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(() => loadPinnedIds());
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(pinnedIds)));
    } catch {
      // Ignore storage write errors
    }
  }, [pinnedIds]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTypingField =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;

      if (event.key === '/' && !isTypingField) {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (event.key === 'Escape' && document.activeElement === searchInputRef.current) {
        if (query) {
          setQuery('');
        } else {
          searchInputRef.current?.blur();
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [query]);

  const queryTokens = useMemo(
    () =>
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    [query],
  );

  const matchesText = useMemo(() => {
    return (id: string) => {
      if (queryTokens.length === 0) return true;
      const corpus = SEARCH_INDEX.get(id) ?? '';
      return queryTokens.every((token) => corpus.includes(token));
    };
  }, [queryTokens]);

  const matchesTier = useMemo(() => {
    return (tiers: LootTier[]) => tierFilter === 'all' || tiers.includes(tierFilter);
  }, [tierFilter]);

  const hasBaseSpecificFilter = socketFilter !== 'all' || ethFilter !== 'all';

  const filteredBases = useMemo(() => {
    return BASE_ENTRIES.filter((entry) => {
      if (activeView === 'watchlist' && !pinnedIds.has(entry.id)) return false;
      if (activeView !== 'all' && activeView !== 'bases' && activeView !== 'watchlist') {
        return false;
      }
      if (!matchesTier(entry.tiers)) return false;
      if (socketFilter !== 'all' && !entry.socketTags.includes(socketFilter)) {
        return false;
      }
      if (ethFilter === 'eth' && !entry.ethSupportsEth) return false;
      if (ethFilter === 'non-eth' && !entry.ethSupportsNonEth) return false;
      if (ethFilter === 'either' && entry.ethCategory !== 'either') return false;
      return matchesText(entry.id);
    });
  }, [activeView, ethFilter, matchesText, matchesTier, pinnedIds, socketFilter]);

  const filteredMagic = useMemo(() => {
    if (hasBaseSpecificFilter) return [];
    if (activeView !== 'all' && activeView !== 'magic' && activeView !== 'watchlist') return [];
    return MAGIC_ENTRIES.filter((entry) => {
      if (activeView === 'watchlist' && !pinnedIds.has(entry.id)) return false;
      if (!matchesTier(entry.tiers)) return false;
      return matchesText(entry.id);
    });
  }, [activeView, hasBaseSpecificFilter, matchesText, matchesTier, pinnedIds]);

  const filteredRare = useMemo(() => {
    if (hasBaseSpecificFilter) return [];
    if (activeView !== 'all' && activeView !== 'rare' && activeView !== 'watchlist') return [];
    return RARE_ENTRIES.filter((entry) => {
      if (activeView === 'watchlist' && !pinnedIds.has(entry.id)) return false;
      if (!matchesTier(entry.tiers)) return false;
      return matchesText(entry.id);
    });
  }, [activeView, hasBaseSpecificFilter, matchesText, matchesTier, pinnedIds]);

  const filteredCrafted = useMemo(() => {
    if (hasBaseSpecificFilter) return [];
    if (activeView !== 'all' && activeView !== 'crafted' && activeView !== 'watchlist') return [];
    return CRAFTED_ENTRIES.filter((entry) => {
      if (activeView === 'watchlist' && !pinnedIds.has(entry.id)) return false;
      if (!matchesTier(entry.tiers)) return false;
      return matchesText(entry.id);
    });
  }, [activeView, hasBaseSpecificFilter, matchesText, matchesTier, pinnedIds]);

  const filteredCharms = useMemo(() => {
    if (hasBaseSpecificFilter) return [];
    if (activeView !== 'all' && activeView !== 'charms' && activeView !== 'watchlist') return [];
    return CHARM_ENTRIES.filter((entry) => {
      if (activeView === 'watchlist' && !pinnedIds.has(entry.id)) return false;
      if (!matchesTier(entry.tiers)) return false;
      return matchesText(entry.id);
    });
  }, [activeView, hasBaseSpecificFilter, matchesText, matchesTier, pinnedIds]);

  const filteredMisc = useMemo(() => {
    if (hasBaseSpecificFilter) return [];
    if (activeView !== 'all' && activeView !== 'misc' && activeView !== 'watchlist') return [];
    return MISC_ENTRIES.filter((entry) => {
      if (activeView === 'watchlist' && !pinnedIds.has(entry.id)) return false;
      if (!matchesTier(entry.tiers)) return false;
      return matchesText(entry.id);
    });
  }, [activeView, hasBaseSpecificFilter, matchesText, matchesTier, pinnedIds]);

  // Sidebar live counts under current search query & filters (independent of active section tab)
  const sidebarCounts = useMemo(() => {
    const bases = BASE_ENTRIES.filter((entry) => {
      if (!matchesTier(entry.tiers)) return false;
      if (socketFilter !== 'all' && !entry.socketTags.includes(socketFilter)) return false;
      if (ethFilter === 'eth' && !entry.ethSupportsEth) return false;
      if (ethFilter === 'non-eth' && !entry.ethSupportsNonEth) return false;
      if (ethFilter === 'either' && entry.ethCategory !== 'either') return false;
      return matchesText(entry.id);
    }).length;
    const magic = hasBaseSpecificFilter
      ? 0
      : MAGIC_ENTRIES.filter((e) => matchesTier(e.tiers) && matchesText(e.id)).length;
    const rare = hasBaseSpecificFilter
      ? 0
      : RARE_ENTRIES.filter((e) => matchesTier(e.tiers) && matchesText(e.id)).length;
    const crafted = hasBaseSpecificFilter
      ? 0
      : CRAFTED_ENTRIES.filter((e) => matchesTier(e.tiers) && matchesText(e.id)).length;
    const charms = hasBaseSpecificFilter
      ? 0
      : CHARM_ENTRIES.filter((e) => matchesTier(e.tiers) && matchesText(e.id)).length;
    const misc = hasBaseSpecificFilter
      ? 0
      : MISC_ENTRIES.filter((e) => matchesTier(e.tiers) && matchesText(e.id)).length;

    return {
      all: bases + magic + rare + crafted + charms + misc,
      bases,
      magic,
      rare,
      crafted,
      charms,
      misc,
    };
  }, [ethFilter, hasBaseSpecificFilter, matchesText, matchesTier, socketFilter]);

  const totalVisible =
    filteredBases.length +
    filteredMagic.length +
    filteredRare.length +
    filteredCrafted.length +
    filteredCharms.length +
    filteredMisc.length;

  const hasAnyFilter =
    query.trim().length > 0 ||
    tierFilter !== 'all' ||
    socketFilter !== 'all' ||
    ethFilter !== 'all' ||
    activeView !== 'all';

  function handleTogglePin(id: string) {
    setPinnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function handleCopyCode(compositeKey: string) {
    const code = compositeKey.split(':')[1] ?? compositeKey;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(compositeKey);
    window.setTimeout(() => {
      setCopiedCode((current) => (current === compositeKey ? null : current));
    }, 1400);
  }

  function handleSelectSection(section: SectionId) {
    setActiveView(section);
    if (section !== 'bases') {
      setSocketFilter('all');
      setEthFilter('all');
    }
    setMobileFiltersOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSocketToggle(option: SocketOption | 'all') {
    setSocketFilter((prev) => (prev === option ? 'all' : option));
    if (option !== 'all' && activeView !== 'all' && activeView !== 'bases' && activeView !== 'watchlist') {
      setActiveView('bases');
    }
  }

  function handleEthToggle(option: EthFilterOption) {
    setEthFilter((prev) => (prev === option ? 'all' : option));
    if (option !== 'all' && activeView !== 'all' && activeView !== 'bases' && activeView !== 'watchlist') {
      setActiveView('bases');
    }
  }

  function handleQuickQuery(term: string) {
    setQuery((prev) => (prev.trim().toLowerCase() === term.toLowerCase() ? '' : term));
    if (activeView === 'watchlist') {
      setActiveView('all');
    }
    setMobileFiltersOpen(false);
  }

  function handleResetAll() {
    setQuery('');
    setActiveView('all');
    setTierFilter('all');
    setSocketFilter('all');
    setEthFilter('all');
  }

  const magicMeta = SECTIONS[1];
  const rareMeta = SECTIONS[2];
  const craftedMeta = SECTIONS[3];
  const charmsMeta = SECTIONS[4];
  const miscMeta = SECTIONS[5];

  const filterSidebarContent = (
    <div className="space-y-7">
      {/* Category Navigation */}
      <div>
        <div className="text-xs font-medium text-[#8C877E] mb-2.5">Sections</div>
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => {
              setActiveView('all');
              setMobileFiltersOpen(false);
            }}
            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-[13.5px] transition-colors cursor-pointer whitespace-nowrap ${
              activeView === 'all'
                ? 'bg-[#1D1C22] text-[#F4EFE6] font-medium'
                : 'text-[#A6A197] hover:text-[#EAE5DB] hover:bg-[#16161C]'
            }`}
          >
            <span>All Sections</span>
            <span className="font-mono-tabular text-xs text-[#88837B]">{sidebarCounts.all}</span>
          </button>

          {SECTIONS.map((sec) => {
            const count = sidebarCounts[sec.id];
            const isActive = activeView === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleSelectSection(sec.id)}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-[13.5px] transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#1D1C22] text-[#F4EFE6] font-medium'
                    : 'text-[#A6A197] hover:text-[#EAE5DB] hover:bg-[#16161C]'
                }`}
              >
                <span className="truncate">
                  <span className="font-mono-tabular text-[11px] text-[#757068] mr-2">
                    {sec.number}
                  </span>
                  <span className={isActive ? sec.accentTextClass : undefined}>{sec.shortLabel}</span>
                </span>
                <span className="font-mono-tabular text-xs text-[#88837B]">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Priority Tier Filter */}
      <div className="pt-5 border-t border-[#1F1F27]">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-medium text-[#8C877E]">Priority Tier</span>
          {tierFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setTierFilter('all')}
              className="text-xs text-[#C89B54] hover:text-[#E5BC78] cursor-pointer whitespace-nowrap shrink-0"
            >
              Reset
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {(
            [
              { id: 'all', label: 'All Curated (BiS + Staples)' },
              { id: 'bis', label: 'Strict BiS Only' },
              { id: 'staple', label: 'SSF Staples (incl. Dual)' },
            ] as const
          ).map((option) => {
            const active = tierFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() =>
                  setTierFilter((prev) =>
                    prev === option.id && option.id !== 'all' ? 'all' : option.id,
                  )
                }
                aria-pressed={active}
                className={`py-1.5 px-2.5 rounded-md text-xs font-medium text-left transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#C89B54] text-[#0D0D10]'
                    : 'bg-[#16161C] text-[#BDB8AE] hover:bg-[#1E1E26] hover:text-[#F4EFE6] border border-[#24242D]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Base Sockets Filter */}
      <div className="pt-5 border-t border-[#1F1F27]">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-medium text-[#8C877E]">Base Sockets</span>
          {socketFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setSocketFilter('all')}
              className="text-xs text-[#C89B54] hover:text-[#E5BC78] cursor-pointer whitespace-nowrap shrink-0"
            >
              Reset
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {SOCKET_OPTIONS.map((opt) => {
            const active = socketFilter === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleSocketToggle(opt)}
                aria-pressed={active}
                className={`py-1.5 px-2.5 rounded-md font-mono-tabular text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#C89B54] text-[#0D0D10]'
                    : 'bg-[#16161C] text-[#BDB8AE] hover:bg-[#1E1E26] hover:text-[#F4EFE6] border border-[#24242D]'
                }`}
              >
                {SOCKET_LABELS[opt]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ethereal Filter */}
      <div className="pt-5 border-t border-[#1F1F27]">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-medium text-[#8C877E]">Base Ethereal</span>
          {ethFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setEthFilter('all')}
              className="text-xs text-[#C89B54] hover:text-[#E5BC78] cursor-pointer whitespace-nowrap shrink-0"
            >
              Reset
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { id: 'all', label: 'Any' },
              { id: 'non-eth', label: 'Non-ethereal' },
              { id: 'eth', label: 'Ethereal' },
              { id: 'either', label: 'Both / Either' },
            ] as const
          ).map((option) => {
            const active = ethFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleEthToggle(option.id)}
                aria-pressed={active}
                className={`py-1.5 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#C89B54] text-[#0D0D10]'
                    : 'bg-[#16161C] text-[#BDB8AE] hover:bg-[#1E1E26] hover:text-[#F4EFE6] border border-[#24242D]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Term Jumps */}
      <div className="pt-5 border-t border-[#1F1F27]">
        <div className="text-xs font-medium text-[#8C877E] mb-2.5">Quick Lookup</div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_QUERIES.map((term) => {
            const isSelected = query.trim().toLowerCase() === term.toLowerCase();
            return (
              <button
                key={term}
                type="button"
                onClick={() => handleQuickQuery(term)}
                aria-pressed={isSelected}
                className={`px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#C89B54] text-[#0D0D10] font-medium'
                    : 'bg-[#16161C] text-[#B8B3A9] hover:text-[#F4EFE6] hover:bg-[#1E1E26] border border-[#24242D]'
                }`}
              >
                {term}
              </button>
            );
          })}
        </div>
      </div>

      {hasAnyFilter && (
        <div className="pt-4 border-t border-[#1F1F27]">
          <button
            type="button"
            onClick={handleResetAll}
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium text-[#D8D3C8] bg-[#181820] hover:bg-[#22222C] border border-[#2B2B35] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset All Filters</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0D0D10] text-[#E6E2DA] flex flex-col">
      {/* Top Navigation Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-[#0D0D10]/95 backdrop-blur-sm border-b border-[#22222B]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={handleResetAll}
            className="font-display text-lg font-bold tracking-wider text-[#F2EDE3] hover:text-[#D8AB60] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] rounded"
          >
            Hell.fltr
          </button>

          {/* Zone 2: 5 concise single-line section links */}
          <nav
            aria-label="Loot sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {SECTIONS.map((sec) => {
              const isCurrent = activeView === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSelectSection(sec.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] rounded-t ${
                    isCurrent
                      ? 'border-[#C89B54] text-[#F4EFE6]'
                      : 'border-transparent text-[#9D988E] hover:text-[#EAE5DB] hover:border-[#3A3835]'
                  }`}
                >
                  {sec.shortLabel}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action Button (Watchlist) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                setActiveView((prev) => (prev === 'watchlist' ? 'all' : 'watchlist'))
              }
              aria-pressed={activeView === 'watchlist'}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                activeView === 'watchlist'
                  ? 'bg-[#C89B54] text-[#0D0D10]'
                  : 'bg-[#181820] text-[#ECE7DD] border border-[#2C2C36] hover:border-[#C89B54]/60 hover:bg-[#1E1E28]'
              }`}
            >
              <Bookmark
                className="w-3.5 h-3.5"
                fill={activeView === 'watchlist' || pinnedIds.size > 0 ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>
                Watchlist
                {pinnedIds.size > 0 ? (
                  <span className="font-mono-tabular ml-1.5">({pinnedIds.size})</span>
                ) : null}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="lg:grid lg:grid-cols-[256px_minmax(0,1fr)] lg:gap-10 items-start">
          {/* Desktop Left Filter Sidebar */}
          <aside
            aria-label="Filter controls"
            className="hidden lg:block sticky top-20 pr-2 max-h-[calc(100vh-6rem)] overflow-y-auto"
          >
            {filterSidebarContent}
          </aside>

          {/* Main Content Viewport */}
          <main className="min-w-0">
            {/* Editorial Title + Instant Search Bar */}
            <div className="pb-6 border-b border-[#22222B]">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#F4EFE6] [text-wrap:balance]">
                    {activeView === 'watchlist'
                      ? 'Farm Watchlist'
                      : 'Hell Loot Evaluation Guide'}
                  </h1>
                  <p className="mt-1.5 text-sm text-[#9A958B] max-w-2xl">
                    {activeView === 'watchlist'
                      ? 'Pinned Solo Self-Found targets you are actively hunting. Click the bookmark icon on any row to add or remove items.'
                      : 'Diablo II: Resurrected (Reign of the Warlock) — SSF offline BiS potential and top progression staples.'}
                  </p>
                </div>
              </div>

              {/* Search Input + Mobile Filter Button */}
              <div className="mt-5 flex items-center gap-2.5">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C877E]"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search bases, codes (xtp, uit, kri, 7wa), runewords, sockets, or affixes..."
                    aria-label="Search Hell loot evaluation guide"
                    className="w-full h-11 pl-10 pr-20 rounded-lg bg-[#14141A] border border-[#2A2A34] text-sm text-[#F4EFE6] placeholder:text-[#78746C] focus:outline-none focus:border-[#C89B54] focus:ring-1 focus:ring-[#C89B54] transition-colors"
                  />
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                    {query ? (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('');
                          searchInputRef.current?.focus();
                        }}
                        aria-label="Clear search"
                        className="inline-flex items-center justify-center w-7 h-7 rounded text-[#9A958B] hover:text-[#F4EFE6] hover:bg-[#23232C] transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    ) : (
                      <kbd className="hidden sm:inline-block font-mono-tabular text-[11px] text-[#7F7A72] border border-[#2A2A34] rounded px-1.5 py-0.5">
                        /
                      </kbd>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((prev) => !prev)}
                  aria-expanded={mobileFiltersOpen}
                  className="lg:hidden inline-flex items-center gap-2 h-11 px-3.5 rounded-lg bg-[#14141A] border border-[#2A2A34] text-xs font-medium text-[#E6E2DA] hover:border-[#C89B54]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#C89B54]" aria-hidden="true" />
                  <span>Filters</span>
                </button>
              </div>

              {/* Mobile Collapsible Filter Panel */}
              {mobileFiltersOpen && (
                <div className="lg:hidden mt-4 p-4 rounded-lg bg-[#131318] border border-[#262630]">
                  {filterSidebarContent}
                </div>
              )}

              {/* Clean Unboxed Status Metadata Line (Zero-Pill Discipline) */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-[#918C83]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-mono-tabular text-[#D6D1C7]">
                    {totalVisible} {totalVisible === 1 ? 'result' : 'results'}
                  </span>
                  {activeView !== 'all' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        View:{' '}
                        <span className="text-[#E6E2DA]">
                          {activeView === 'watchlist'
                            ? 'Watchlist'
                            : SECTIONS.find((s) => s.id === activeView)?.title}
                        </span>
                      </span>
                    </>
                  )}
                  {tierFilter !== 'all' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#D8AB60]">
                        {tierFilter === 'bis' ? 'Strict BiS Only' : 'SSF Staples'}
                      </span>
                    </>
                  )}
                  {socketFilter !== 'all' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular text-[#E6E2DA]">
                        {SOCKET_LABELS[socketFilter]}
                      </span>
                    </>
                  )}
                  {ethFilter !== 'all' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#E6E2DA]">
                        {ethFilter === 'eth'
                          ? 'Ethereal'
                          : ethFilter === 'non-eth'
                            ? 'Non-ethereal'
                            : 'Both / Either'}
                      </span>
                    </>
                  )}
                  {query.trim() && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        Query: <span className="text-[#E6E2DA]">“{query.trim()}”</span>
                      </span>
                    </>
                  )}
                </div>

                {hasAnyFilter && (
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="text-xs font-medium text-[#C89B54] hover:text-[#E5BC78] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>

            {/* Results / Empty States */}
            <div className="mt-7 space-y-11">
              {totalVisible === 0 ? (
                <div className="py-14 px-6 text-center bg-[#131318] border border-[#24242D] rounded-lg">
                  {activeView === 'watchlist' && pinnedIds.size === 0 ? (
                    <>
                      <p className="font-display text-lg font-semibold text-[#EAE5DB]">
                        Your Watchlist is Empty
                      </p>
                      <p className="mt-2 text-sm text-[#959086] max-w-md mx-auto">
                        Pin runeword bases, magic rolls, or rare slots while farming so your active SSF targets stay one click away.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveView('all')}
                        className="mt-5 px-4 py-2 rounded-md text-xs font-semibold bg-[#C89B54] text-[#0D0D10] hover:bg-[#D8AD66] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Browse All Rules
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="font-display text-lg font-semibold text-[#EAE5DB]">
                        No Matching Loot Rules
                      </p>
                      <p className="mt-2 text-sm text-[#959086] max-w-md mx-auto">
                        Nothing in the current filter matches{' '}
                        {query.trim() ? `“${query.trim()}”` : 'the selected socket and ethereal criteria'}.
                        Try a broader term like an item code, runeword, or stat abbreviation.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetAll}
                        className="mt-5 px-4 py-2 rounded-md text-xs font-semibold bg-[#C89B54] text-[#0D0D10] hover:bg-[#D8AD66] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Clear Search &amp; Filters
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <BasesTable
                    entries={filteredBases}
                    queryTokens={queryTokens}
                    pinnedIds={pinnedIds}
                    copiedCode={copiedCode}
                    onTogglePin={handleTogglePin}
                    onCopyCode={handleCopyCode}
                  />

                  <RuleSectionTable
                    meta={magicMeta}
                    entries={filteredMagic}
                    columnHeaderItem="Item"
                    columnHeaderRule="What Makes It a Keeper"
                    queryTokens={queryTokens}
                    pinnedIds={pinnedIds}
                    copiedCode={copiedCode}
                    onTogglePin={handleTogglePin}
                    onCopyCode={handleCopyCode}
                  />

                  <RuleSectionTable
                    meta={rareMeta}
                    entries={filteredRare}
                    columnHeaderItem="Slot"
                    columnHeaderRule="Keep If It Rolls These Combos"
                    queryTokens={queryTokens}
                    pinnedIds={pinnedIds}
                    copiedCode={copiedCode}
                    onTogglePin={handleTogglePin}
                    onCopyCode={handleCopyCode}
                  />

                  <RuleSectionTable
                    meta={craftedMeta}
                    entries={filteredCrafted}
                    columnHeaderItem="Craft"
                    columnHeaderRule="Recipe & BiS Roll Target"
                    queryTokens={queryTokens}
                    pinnedIds={pinnedIds}
                    copiedCode={copiedCode}
                    onTogglePin={handleTogglePin}
                    onCopyCode={handleCopyCode}
                  />

                  <RuleSectionTable
                    meta={charmsMeta}
                    entries={filteredCharms}
                    columnHeaderItem="Item"
                    columnHeaderRule="What to Keep"
                    queryTokens={queryTokens}
                    pinnedIds={pinnedIds}
                    copiedCode={copiedCode}
                    onTogglePin={handleTogglePin}
                    onCopyCode={handleCopyCode}
                  />

                  <RuleSectionTable
                    meta={miscMeta}
                    entries={filteredMisc}
                    columnHeaderItem="Category"
                    columnHeaderRule="What to Keep & Why"
                    queryTokens={queryTokens}
                    pinnedIds={pinnedIds}
                    copiedCode={copiedCode}
                    onTogglePin={handleTogglePin}
                    onCopyCode={handleCopyCode}
                  />
                </>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Quiet Footer */}
      <footer className="mt-14 border-t border-[#1D1D25]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#7D7870]">
          <span>D2R: Reign of the Warlock · SSF Offline BiS Reference</span>
          <span>Press / to search · Esc to clear · Watchlist saves locally</span>
        </div>
      </footer>
    </div>
  );
}
