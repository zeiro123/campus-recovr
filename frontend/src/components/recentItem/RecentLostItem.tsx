import { Spinner } from "flowbite-react";
import { Link } from "react-router-dom";
import {
  FaCalendarAlt,
  FaCheck,
  FaMapMarkerAlt,
  FaSuitcase,
} from "react-icons/fa";
import { useGetLostItemsQuery } from "../../redux/api/api";
import type { LostItem } from "../../types/types";
import ItemPhoto from "../item/ItemPhoto";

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

const RecentLostItem = () => {
  const { data: lostItems, isLoading } = useGetLostItemsQuery({});

  if (isLoading) {
    return (
      <div className="grid min-h-[40vh] place-items-center py-16">
        <Spinner size="lg" className="text-accent" />
      </div>
    );
  }

  const items = [...(lostItems?.data ?? [])]
    .sort(
      (a: LostItem, b: LostItem) =>
        new Date(b?.date || b?.createdAt || 0).getTime() -
        new Date(a?.date || a?.createdAt || 0).getTime()
    )
    .slice(0, 8);

  return (
    <section className="py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 border-b border-line pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="section-title">Recently reported lost</h2>
            <p className="mt-1.5 text-[15px] text-ink-dim">
              Keep an eye out — one of these might be yours.
            </p>
          </div>
          <Link
            to="/lostItems"
            className="shrink-0 text-[13px] font-medium text-accent hover:text-accent-deep"
          >
            View all lost items
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="mx-auto max-w-md text-center">
            <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-xl bg-surface-3 text-xl text-ink-mute">
              <FaSuitcase />
            </div>
            <p className="text-ink-dim">
              Nothing reported lost yet — if you lost something, tell us.
            </p>
            <Link to="/reportlostItem" className="btn btn-brand mt-6">
              Report a Lost Item
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {items.map((item: LostItem) => (
              <Link
                key={item?.id}
                to={`/lostItems/${item?.id}`}
                className="card card-hover group overflow-hidden"
              >
                <div className="relative h-40 w-full overflow-hidden border-b border-line bg-surface-2">
                  <ItemPhoto
                    src={item?.img}
                    alt={item?.lostItemName}
                    className="h-full w-full"
                  />
                  {item?.isFound ? (
                    <span className="badge badge-ok absolute right-2 top-2 bg-surface/95 backdrop-blur-sm">
                      <FaCheck className="h-2.5 w-2.5" />
                      Found
                    </span>
                  ) : (
                    <span className="badge badge-danger absolute right-2 top-2 bg-surface/95 backdrop-blur-sm">
                      Lost
                    </span>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="line-clamp-1 text-[14.5px] font-semibold text-ink">
                    {item?.lostItemName}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-ink-dim">
                    {item?.description}
                  </p>

                  <div className="mt-3 space-y-1.5 text-[12.5px] text-ink-mute">
                    <div className="flex items-center gap-1.5">
                      <FaCalendarAlt className="h-3 w-3 shrink-0 opacity-70" />
                      <span>{formatDate(item?.date)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <FaMapMarkerAlt className="h-3 w-3 shrink-0 opacity-70" />
                      <span className="line-clamp-1">{item?.location}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default RecentLostItem;
