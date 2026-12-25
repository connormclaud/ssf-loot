import { Bookmark, Check, Copy } from 'lucide-react';
import { BaseEntry, getTierDisplayLabel } from '../data/lootGuide';
import { RichText } from './RichText';

interface BasesTableProps {
  entries: BaseEntry[];
  queryTokens: string[];
  pinnedIds: Set<string>;
  copiedCode: string | null;
  onTogglePin: (id: string) => void;
  onCopyCode: (code: string) => void;
}

export function BasesTable({
  entries,
  queryTokens,
  pinnedIds,
  copiedCode,
  onTogglePin,
  onCopyCode,
}: BasesTableProps) {
  if (entries.length === 0) return null;

  return (
    <section id="section-bases" aria-labelledby="heading-bases" className="scroll-mt-20">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-[#24242D]">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2
            id="heading-bases"
            className="font-display text-lg sm:text-xl font-semibold tracking-wide text-[#EFEAE0]"
          >
            01. Runeword &amp; Imbue Bases
          </h2>
          <span className="text-xs text-[#918C83]">
            White / Grey / Superior / Ethereal — PvM BiS &amp; SSF Staples
          </span>
        </div>
        <span className="font-mono-tabular text-xs text-[#8C877E]">
          {entries.length} {entries.length === 1 ? 'base' : 'bases'}
        </span>
      </div>

      {/* Desktop High-Density Table */}
      <div className="mt-4 hidden md:block overflow-x-auto bg-[#131318] border border-[#24242D] rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#24242D] bg-[#16161C] text-xs font-medium text-[#9A958B]">
              <th className="py-2.5 pl-4 pr-3 w-[25%]">Base</th>
              <th className="py-2.5 px-3 w-[18%]">Keep Sockets</th>
              <th className="py-2.5 px-3 w-[19%]">Ethereal?</th>
              <th className="py-2.5 px-3 w-[33%]">What to Look For / Runeword</th>
              <th className="py-2.5 pl-2 pr-4 w-[5%] text-right">Pin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E1E26] text-[13.5px] leading-relaxed">
            {entries.map((entry) => {
              const isPinned = pinnedIds.has(entry.id);
              return (
                <tr
                  key={entry.id}
                  className="hover:bg-[#18181F] transition-colors duration-150 align-top"
                >
                  <td className="py-3 pl-4 pr-3">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="font-semibold text-[#F1ECE2]">
                        <RichText text={entry.name} queryTokens={queryTokens} />
                      </span>
                      {entry.codes.length > 0 && (
                        <span className="inline-flex flex-wrap items-center gap-1">
                          {entry.codes.map((code) => {
                            const isCopied = copiedCode === `${entry.id}:${code}`;
                            return (
                              <button
                                key={code}
                                type="button"
                                onClick={() => onCopyCode(`${entry.id}:${code}`)}
                                title={`Copy item code "${code}"`}
                                className="inline-flex items-center gap-1 font-mono-tabular text-[11.5px] text-[#C89B54] hover:text-[#E8C480] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C89B54] rounded px-1 py-0.5 bg-[#1B1A17] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span>{code}</span>
                                {isCopied ? (
                                  <Check className="w-3 h-3 text-[#7AC78B]" aria-hidden="true" />
                                ) : (
                                  <Copy className="w-2.5 h-2.5 opacity-60" aria-hidden="true" />
                                )}
                              </button>
                            );
                          })}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#918C83] leading-snug">
                      <span
                        className={
                          entry.tiers.includes('bis')
                            ? 'font-medium text-[#C89B54]'
                            : 'font-medium text-[#9BA8B8]'
                        }
                      >
                        {getTierDisplayLabel(entry.tiers)}
                      </span>
                      {entry.subtitle && (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-[#524E48]">
                            ·
                          </span>
                          <RichText text={entry.subtitle} queryTokens={queryTokens} />
                        </>
                      )}
                    </p>
                  </td>

                  <td className="py-3 px-3 text-[#D8D3C8] font-mono-tabular text-[13px]">
                    <RichText text={entry.socketsDisplay} queryTokens={queryTokens} />
                  </td>

                  <td className="py-3 px-3 text-[13px]">
                    <span
                      className={
                        entry.ethCategory === 'eth'
                          ? 'text-[#A6BBD4]'
                          : 'text-[#C8C3B8]'
                      }
                    >
                      <RichText
                        text={entry.ethDisplay}
                        queryTokens={queryTokens}
                        strongClassName={
                          entry.ethCategory === 'eth'
                            ? 'font-semibold text-[#BED2EA]'
                            : 'font-semibold text-[#EAE5DB]'
                        }
                      />
                    </span>
                  </td>

                  <td className="py-3 px-3 text-[#D6D1C7]">
                    <RichText text={entry.details} queryTokens={queryTokens} />
                  </td>

                  <td className="py-2.5 pl-2 pr-4 text-right">
                    <button
                      type="button"
                      onClick={() => onTogglePin(entry.id)}
                      aria-label={isPinned ? `Remove ${entry.name} from watchlist` : `Pin ${entry.name} to watchlist`}
                      aria-pressed={isPinned}
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] cursor-pointer ${
                        isPinned
                          ? 'text-[#D8AB60] bg-[#C89B54]/15 hover:bg-[#C89B54]/25'
                          : 'text-[#736F68] hover:text-[#D4CFC5] hover:bg-[#22222B]'
                      }`}
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={isPinned ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked List */}
      <div className="mt-4 md:hidden divide-y divide-[#22222B] bg-[#131318] border border-[#24242D] rounded-lg">
        {entries.map((entry) => {
          const isPinned = pinnedIds.has(entry.id);
          return (
            <article key={entry.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <h3 className="text-[15px] font-semibold text-[#F1ECE2]">
                      <RichText text={entry.name} queryTokens={queryTokens} />
                    </h3>
                    {entry.codes.map((code) => {
                      const isCopied = copiedCode === `${entry.id}:${code}`;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => onCopyCode(`${entry.id}:${code}`)}
                          className="inline-flex items-center gap-1 font-mono-tabular text-xs text-[#C89B54] bg-[#1B1A17] px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>{code}</span>
                          {isCopied ? (
                            <Check className="w-3 h-3 text-[#7AC78B]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-2.5 h-2.5 opacity-60" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-0.5 text-xs text-[#918C83]">
                    <span
                      className={
                        entry.tiers.includes('bis')
                          ? 'font-medium text-[#C89B54]'
                          : 'font-medium text-[#9BA8B8]'
                      }
                    >
                      {getTierDisplayLabel(entry.tiers)}
                    </span>
                    {entry.subtitle && (
                      <>
                        <span aria-hidden="true" className="mx-1.5 text-[#524E48]">
                          ·
                        </span>
                        <RichText text={entry.subtitle} queryTokens={queryTokens} />
                      </>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePin(entry.id)}
                  aria-label={isPinned ? `Remove ${entry.name} from watchlist` : `Pin ${entry.name} to watchlist`}
                  aria-pressed={isPinned}
                  className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 -mt-2 rounded-md transition-colors cursor-pointer ${
                    isPinned ? 'text-[#D8AB60]' : 'text-[#7A756D] hover:text-[#E6E2DA]'
                  }`}
                >
                  <Bookmark className="w-4 h-4" fill={isPinned ? 'currentColor' : 'none'} aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#B5B0A6]">
                <span className="font-mono-tabular">
                  <span className="text-[#7E7970]">Sockets: </span>
                  <RichText text={entry.socketsDisplay} queryTokens={queryTokens} />
                </span>
                <span aria-hidden="true" className="text-[#4B4843]">
                  ·
                </span>
                <span>
                  <span className="text-[#7E7970]">Ethereal: </span>
                  <RichText text={entry.ethDisplay} queryTokens={queryTokens} />
                </span>
              </div>

              <p className="text-[13.5px] leading-relaxed text-[#D6D1C7]">
                <RichText text={entry.details} queryTokens={queryTokens} />
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
