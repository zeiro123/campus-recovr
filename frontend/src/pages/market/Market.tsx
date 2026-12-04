import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Spinner } from "flowbite-react";
import {
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaMapMarkerAlt,
  FaPlus,
  FaSearch,
  FaTag,
} from "react-icons/fa";
import { useCategoryQuery, useGetListingsQuery } from "../../redux/api/api";
import type { Listing } from "../../types/types";
import ItemPhoto from "../../components/item/ItemPhoto";

export const money = (cents: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format((cents || 0) / 100);

export const conditionLabel: Record<string, string> = {
  NEW: "New",
  LIKE_NEW: "Like new",
  GOOD: "Good",
  FAIR: "Fair",
};

const Market = () => {
  const [term, setTerm] = useState("");
  const [applied, setApplied] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [condition, setCondition] = useState("");
  const [sort, setSort] = useState("createdAt|desc");
  const [page, setPage] = useState(1);

  // Debounce typing so a keystroke does not fire a request.
  useEffect(() => {
    const t = setTimeout(() => {
      setApplied(term.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [term]);

  const [sortBy, sortOrder] = sort.split("|");

  const { data, isLoading } = useGetListingsQuery({
    page,
    limit: 12,
    sortBy,
    sortOrder,
    ...(applied ? { searchTerm: applied } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(condition ? { condition } : {}),
  });
  const { data: categories } = useCategoryQuery({});

  const items: Listing[] = data?.data ?? [];
  const totalPages = data?.meta?.totalPage || 1;
  const total = data?.meta?.total ?? 0;

  return (
    <div className="page pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="eyebrow">Marketplace</span>
            <h1 className="mt-2 text-[1.75rem] font-semibold tracking-[-0.02em] text-ink md:text-[2rem]">
              Campus market
            </h1>
            <p className="mt-1.5 max-w-xl text-[15px] text-ink-dim">
              Textbooks, calculators, electronics and anything else students
              sell to each other. Sellers are verified students.
            </p>
          </div>
          <Link to="/market/sell" className="btn btn-brand shrink-0">
            <FaPlus className="h-3 w-3" />
            Sell an item
          </Link>
        </div>

        {/* Toolbar */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <FaSearch className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-mute" />
            <input
              className="field pl-9"
              placeholder="Search listings"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              aria-label="Search listings"
            />
          </div>
          <select
            className="field sm:w-44"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {(categories?.data ?? []).map((c: { id: string; name: string }) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            className="field sm:w-40"
            value={condition}
            onChange={(e) => {
              setCondition(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by condition"
          >
            <option value="">Any condition</option>
            <option value="NEW">New</option>
            <option value="LIKE_NEW">Like new</option>
            <option value="GOOD">Good</option>
            <option value="FAIR">Fair</option>
          </select>
          <select
            className="field sm:w-44"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            aria-label="Sort listings"
          >
            <option value="createdAt|desc">Newest first</option>
            <option value="priceCents|asc">Price: low to high</option>
            <option value="priceCents|desc">Price: high to low</option>
            <option value="title|asc">Title: A to Z</option>
          </select>
          <span className="shrink-0 text-[13px] font-medium text-ink-mute">
            {total} {total === 1 ? "listing" : "listings"}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="grid place-items-center py-20">
            <Spinner size="lg" className="text-accent" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center">
            <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-xl bg-surface-3 text-ink-mute">
              <FaTag />
            </div>
            <h2 className="text-[15px] font-semibold text-ink">
              Nothing listed yet
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-[13.5px] text-ink-dim">
              {applied || categoryId
                ? "No listings match that search. Try a different word or category."
                : "Be the first to list something. Books and calculators move fastest."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <Link
                key={item.id}
                to={`/market/${item.id}`}
                className="card card-hover group flex flex-col overflow-hidden"
              >
                <div className="relative overflow-hidden border-b border-line bg-surface-2">
                  <ItemPhoto
                    src={item.img}
                    alt={item.title}
                    className="h-40 w-full"
                  />
                  {item.status === "RESERVED" && (
                    <span className="badge badge-warn absolute right-2 top-2 bg-surface/95 backdrop-blur-sm">
                      Reserved
                    </span>
                  )}
                  {item.status === "SOLD" && (
                    <span className="badge badge-neutral absolute right-2 top-2 bg-surface/95 backdrop-blur-sm">
                      Sold
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[16px] font-semibold tabular-nums text-ink">
                      {money(item.priceCents, item.currency)}
                    </p>
                    <span className="text-[11.5px] text-ink-mute">
                      {conditionLabel[item.condition] || item.condition}
                    </span>
                  </div>
                  <h3 className="mt-1 line-clamp-2 text-[13.5px] font-medium leading-snug text-ink">
                    {item.title}
                  </h3>
                  <div className="mt-auto pt-3">
                    {item.location && (
                      <div className="flex items-center gap-1.5 text-[12px] text-ink-mute">
                        <FaMapMarkerAlt className="h-2.5 w-2.5 shrink-0 opacity-70" />
                        <span className="line-clamp-1">{item.location}</span>
                      </div>
                    )}
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="truncate text-[12px] text-ink-mute">
                        {item.seller?.name ||
                          item.seller?.username ||
                          "Student"}
                      </span>
                      {item.seller?.verification?.status === "VERIFIED" && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-medium text-ok">
                          <FaCheckCircle className="h-2.5 w-2.5" />
                          Verified
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn btn-outline btn-sm disabled:opacity-40"
            >
              <FaChevronLeft className="h-2.5 w-2.5" />
              Previous
            </button>
            <span className="px-2 text-[13px] text-ink-mute">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="btn btn-outline btn-sm disabled:opacity-40"
            >
              Next
              <FaChevronRight className="h-2.5 w-2.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Market;
