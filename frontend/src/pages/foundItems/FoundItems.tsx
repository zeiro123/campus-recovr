import { useGetFoundItemsQuery } from "../../redux/api/api";
import type { FoundItem } from "../../types/types";
import { Link } from "react-router-dom";
import {
  FaSearch,
  FaChevronLeft,
  FaChevronRight,
  FaTimes,
  FaCheckCircle,
  FaBoxOpen,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaUser,
} from "react-icons/fa";
import { useState } from "react";
import ItemPhoto from "../../components/item/ItemPhoto";
import ContactActions from "../../components/item/ContactActions";

const formatDate = (date: string | Date | undefined) => {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Content of the expandable item panel (shared by the desktop side column and
// the mobile drawer). The panel is closed with the X — the grid reflows back.
const PanelBody = ({
  item,
  onClose,
}: {
  item: FoundItem;
  onClose: () => void;
}) => (
  <div className="flex h-full flex-col">
    <div className="flex items-center justify-between border-b border-line px-4 py-3">
      <span className="text-xs font-semibold uppercase tracking-wide text-ink-mute">
        Item details
      </span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close item details"
        className="flex h-8 w-8 items-center justify-center rounded-full text-ink-mute transition hover:bg-surface-2 hover:text-ink"
      >
        <FaTimes className="h-4 w-4" />
      </button>
    </div>

    <div className="flex-1 space-y-4 overflow-y-auto p-4">
      <div className="relative">
        <ItemPhoto
          src={item?.img}
          alt={item?.foundItemName}
          className="h-48 w-full rounded-xl"
        />
        {item?.isClaimed ? (
          <span className="badge badge-ok absolute right-3 top-3 bg-surface/90 backdrop-blur-md">
            <FaCheckCircle className="h-3 w-3" />
            Claimed
          </span>
        ) : (
          <span className="badge badge-accent absolute right-3 top-3 bg-surface/90 backdrop-blur-md">
            <FaBoxOpen className="h-3 w-3" />
            Available
          </span>
        )}
      </div>

      <div>
        <h2 className="text-lg font-bold text-ink">{item?.foundItemName}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-dim">
          {item?.description || "No description provided."}
        </p>
      </div>

      <dl className="divide-y divide-line rounded-xl bg-surface-2 px-3">
        <div className="flex items-center gap-2.5 py-2.5 text-sm">
          <FaCalendarAlt className="text-accent" />
          <span className="text-ink-mute">Date found</span>
          <span className="ml-auto font-medium text-ink">
            {formatDate(item?.date || item?.createdAt)}
          </span>
        </div>
        <div className="flex items-center gap-2.5 py-2.5 text-sm">
          <FaMapMarkerAlt className="text-accent" />
          <span className="text-ink-mute">Location</span>
          <span className="ml-auto line-clamp-1 text-right font-medium text-ink">
            {item?.location || "Not specified"}
          </span>
        </div>
        <div className="flex items-center gap-2.5 py-2.5 text-sm">
          <FaUser className="text-accent" />
          <span className="text-ink-mute">Found by</span>
          <span className="ml-auto font-medium text-ink">
            {item?.user?.username || "Anonymous"}
          </span>
        </div>
      </dl>

      <ContactActions
        ownerUserId={item?.user?.id}
        ownerUsername={item?.user?.username}
        ownerPhone={item?.user?.phone}
        itemPhone={item?.phone}
        itemName={item?.foundItemName || "this item"}
        context="found"
      />

      <Link
        to={`/foundItems/${item?.id}`}
        className="btn btn-outline w-full"
        onClick={onClose}
      >
        Open full page
      </Link>
    </div>
  </div>
);

const FoundItemsPage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(12);
  const [selected, setSelected] = useState<FoundItem | null>(null);

  const { data: foundItems, isLoading } = useGetFoundItemsQuery({
    page: currentPage,
    limit,
  });

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const totalPages = foundItems?.meta?.totalPage || 1;

  // Newest first — recency is the primary signal when scanning for your item.
  const items = [...(foundItems?.data ?? [])].sort(
    (a: FoundItem, b: FoundItem) =>
      new Date(b?.date || b?.createdAt || 0).getTime() -
      new Date(a?.date || a?.createdAt || 0).getTime()
  );

  if (isLoading)
    return (
      <div className="page">
        <div className="mx-auto max-w-screen-2xl px-4 py-8 sm:py-6 lg:px-6">
          {/* Header Skeleton */}
          <div className="mx-auto mb-12 max-w-2xl space-y-4 text-center">
            <div className="skeleton mx-auto h-9 w-64" />
            <div className="skeleton mx-auto h-5 w-3/4 max-w-md" />
          </div>

          {/* Cards Skeleton */}
          <div className="container mx-auto px-4">
            <div className="mx-auto grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="card overflow-hidden">
                  <div className="skeleton h-56 rounded-none" />
                  <div className="p-6">
                    <div className="skeleton mb-3 h-6 w-2/3" />
                    <div className="mb-4 space-y-2">
                      <div className="skeleton h-4" />
                      <div className="skeleton h-4 w-3/4" />
                    </div>
                    <div className="mb-4 space-y-2">
                      <div className="skeleton h-4 w-1/2" />
                      <div className="skeleton h-4 w-2/3" />
                    </div>
                    <div className="skeleton h-10" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  return (
    <div className="page pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="mb-8 flex flex-col justify-between gap-3 border-b border-line pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="eyebrow">Browse</span>
            <h2 className="mt-2 text-[1.75rem] font-semibold tracking-[-0.02em] text-ink md:text-[2rem]">
              All Found Items
            </h2>
            <p className="mt-1.5 text-[15px] text-ink-dim">
              Items handed in by the community, waiting to be claimed.
            </p>
          </div>
          <p className="shrink-0 text-[13px] font-medium text-ink-mute">
            {foundItems?.meta?.total ?? foundItems?.data?.length ?? 0} listed
          </p>
        </div>
      </div>
      {/* card items */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-start gap-6">
          <div className="min-w-0 flex-1">
            {items.length === 0 ? (
              <div className="py-16 text-center">
                <div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-xl border border-line bg-surface shadow-card">
                  <FaSearch className="text-xl text-ink-mute" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-ink">
                  No found items yet
                </h3>
                <p className="mx-auto mb-6 max-w-md text-sm text-ink-dim">
                  No found items have been reported yet. Check back later or be
                  the first to report a found item!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((foundItem: FoundItem) => {
                  const isSelected = selected?.id === foundItem?.id;
                  return (
                    <button
                      type="button"
                      key={foundItem?.id}
                      onClick={() => setSelected(isSelected ? null : foundItem)}
                      className={`card card-hover group flex flex-col overflow-hidden p-0 text-left ${
                        isSelected
                          ? "border-accent ring-1 ring-accent"
                          : ""
                      }`}
                    >
                      <div className="relative overflow-hidden border-b border-line bg-surface-2">
                        <ItemPhoto
                          src={foundItem?.img}
                          alt={foundItem?.foundItemName}
                          className="h-40 w-full"
                        />
                        {foundItem?.isClaimed && (
                          <span className="badge badge-ok absolute right-2 top-2 bg-surface/95 backdrop-blur-sm">
                            <FaCheckCircle className="h-2.5 w-2.5" />
                            Claimed
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <h3 className="line-clamp-1 text-[14.5px] font-semibold text-ink">
                          {foundItem?.foundItemName}
                        </h3>
                        <div className="mt-2 space-y-1.5 text-[12.5px] text-ink-mute">
                          <div className="flex items-center gap-1.5">
                            <FaMapMarkerAlt className="h-3 w-3 shrink-0 opacity-70" />
                            <span className="line-clamp-1">
                              {foundItem?.location || "Location not set"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <FaCalendarAlt className="h-3 w-3 shrink-0 opacity-70" />
                            <span>
                              {formatDate(
                                foundItem?.date || foundItem?.createdAt
                              )}
                            </span>
                          </div>
                        </div>
                        <span className="mt-3 flex items-center gap-1 text-[12px] font-medium text-accent opacity-0 transition-opacity group-hover:opacity-100">
                          View details
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Expanded item panel — desktop (sticky side column) */}
          {selected && (
            <aside className="sticky top-24 z-[60] hidden w-96 shrink-0 xl:block">
              <div className="card overflow-hidden">
                <PanelBody item={selected} onClose={() => setSelected(null)} />
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* Expanded item panel — mobile / tablet drawer */}
      {selected && (
        <div className="fixed inset-0 z-[60] xl:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          />
          <div className="absolute inset-y-0 right-0 w-96 max-w-[92vw] overflow-y-auto bg-canvas shadow-pop">
            <div className="min-h-full border-l border-line">
              <PanelBody item={selected} onClose={() => setSelected(null)} />
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Pagination */}
      {totalPages > 1 && (
        <div className="mt-12 flex flex-col items-center space-y-4 pb-8">
          {/* Page Info */}
          <div className="text-sm text-ink-mute">
            Showing page {currentPage} of {totalPages} (
            {foundItems?.meta?.total || 0} total items)
          </div>

          <nav className="inline-flex items-center gap-1 rounded-2xl border border-line bg-surface p-2 shadow-card">
            {/* Previous Button */}
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`inline-flex items-center rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                currentPage === 1
                  ? "cursor-not-allowed text-ink-mute"
                  : "text-ink-dim hover:bg-ink/5 hover:text-ink"
              }`}
            >
              <FaChevronLeft className="mr-2 h-3 w-3" />
              Previous
            </button>

            {/* Page Numbers */}
            <div className="flex items-center gap-1">
              {(() => {
                const pages = [];
                const maxVisiblePages = 5;
                let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                const endPage = Math.min(
                  totalPages,
                  startPage + maxVisiblePages - 1
                );

                // Adjust startPage if we're near the end
                if (endPage - startPage + 1 < maxVisiblePages) {
                  startPage = Math.max(1, endPage - maxVisiblePages + 1);
                }

                // First page
                if (startPage > 1) {
                  pages.push(
                    <button
                      key={1}
                      onClick={() => handlePageChange(1)}
                      className="rounded-lg px-3 py-2 text-sm font-medium text-ink-dim transition-colors hover:bg-ink/5"
                    >
                      1
                    </button>
                  );
                  if (startPage > 2) {
                    pages.push(
                      <span key="ellipsis1" className="px-2 text-ink-mute">
                        ...
                      </span>
                    );
                  }
                }

                // Visible pages
                for (let i = startPage; i <= endPage; i++) {
                  pages.push(
                    <button
                      key={i}
                      onClick={() => handlePageChange(i)}
                      className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        currentPage === i
                          ? "bg-accent-strong text-accent-ink"
                          : "text-ink-dim hover:bg-ink/5"
                      }`}
                    >
                      {i}
                    </button>
                  );
                }

                // Last page
                if (endPage < totalPages) {
                  if (endPage < totalPages - 1) {
                    pages.push(
                      <span key="ellipsis2" className="px-2 text-ink-mute">
                        ...
                      </span>
                    );
                  }
                  pages.push(
                    <button
                      key={totalPages}
                      onClick={() => handlePageChange(totalPages)}
                      className="rounded-lg px-3 py-2 text-sm font-medium text-ink-dim transition-colors hover:bg-ink/5"
                    >
                      {totalPages}
                    </button>
                  );
                }

                return pages;
              })()}
            </div>

            {/* Next Button */}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`inline-flex items-center rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                currentPage === totalPages
                  ? "cursor-not-allowed text-ink-mute"
                  : "text-ink-dim hover:bg-ink/5 hover:text-ink"
              }`}
            >
              Next
              <FaChevronRight className="ml-2 h-3 w-3" />
            </button>
          </nav>

          {/* Quick Jump */}
          {totalPages > 10 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-ink-mute">Go to page:</span>
              <input
                type="number"
                min="1"
                max={totalPages}
                value={currentPage}
                onChange={(e) => {
                  const page = parseInt(e.target.value);
                  if (page >= 1 && page <= totalPages) {
                    handlePageChange(page);
                  }
                }}
                className="field w-16 px-2 py-1 text-center"
              />
              <span className="text-ink-mute">of {totalPages}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FoundItemsPage;
