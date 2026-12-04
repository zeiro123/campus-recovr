import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { Spinner } from "flowbite-react";
import { FaPlus, FaTrashAlt } from "react-icons/fa";
import {
  useDeleteListingMutation,
  useGetMyListingsQuery,
  useSetListingStatusMutation,
} from "../../redux/api/api";
import type { Listing } from "../../types/types";
import ItemPhoto from "../../components/item/ItemPhoto";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { conditionLabel, money } from "../../pages/market/Market";

const statusBadge = (status: string) => {
  if (status === "ACTIVE") return "badge badge-ok";
  if (status === "RESERVED") return "badge badge-warn";
  if (status === "SOLD") return "badge badge-neutral";
  return "badge badge-danger";
};

const MyListings = () => {
  const { data, isLoading } = useGetMyListingsQuery({});
  const [setStatus] = useSetListingStatusMutation();
  const [remove] = useDeleteListingMutation();

  const items: Listing[] = data?.data ?? [];

  const change = async (id: string, status: string) => {
    try {
      await setStatus({ id, status }).unwrap();
      toast.success(`Listing marked ${status.toLowerCase()}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const drop = async (id: string) => {
    try {
      await remove(id).unwrap();
      toast.success("Listing removed");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (isLoading) {
    return (
      <div className="grid place-items-center py-20">
        <Spinner size="lg" className="text-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
        <div>
          <h1 className="text-[1.3rem] font-semibold tracking-[-0.02em] text-ink">
            My listings
          </h1>
          <p className="mt-1 text-[13px] text-ink-dim">
            Items you are selling on the campus market.
          </p>
        </div>
        <Link to="/market/sell" className="btn btn-primary btn-sm">
          <FaPlus className="h-2.5 w-2.5" />
          New listing
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-[14px] font-medium text-ink">No listings yet</p>
          <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-ink-dim">
            Books, calculators and electronics tend to move fastest.
          </p>
          <Link to="/market/sell" className="btn btn-brand mt-5">
            List your first item
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="divide-y divide-line">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-line bg-surface-2">
                  <ItemPhoto
                    src={item.img}
                    alt={item.title}
                    className="h-full w-full"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/market/${item.id}`}
                      className="truncate text-[14px] font-semibold text-ink hover:text-accent"
                    >
                      {item.title}
                    </Link>
                    <span className={statusBadge(item.status)}>
                      {item.status.toLowerCase()}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-ink-mute">
                    {money(item.priceCents, item.currency)} ·{" "}
                    {conditionLabel[item.condition] || item.condition}
                    {item.category?.name ? ` · ${item.category.name}` : ""}
                    {` · ${item.views ?? 0} views`}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  {item.status !== "SOLD" && (
                    <button
                      type="button"
                      onClick={() => change(item.id, "SOLD")}
                      className="btn btn-outline btn-sm"
                    >
                      Mark sold
                    </button>
                  )}
                  {item.status === "ACTIVE" && (
                    <button
                      type="button"
                      onClick={() => change(item.id, "RESERVED")}
                      className="btn btn-ghost btn-sm"
                    >
                      Reserve
                    </button>
                  )}
                  {item.status !== "ACTIVE" && item.status !== "SOLD" && (
                    <button
                      type="button"
                      onClick={() => change(item.id, "ACTIVE")}
                      className="btn btn-ghost btn-sm"
                    >
                      Relist
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => drop(item.id)}
                    className="btn btn-danger btn-sm"
                    aria-label={`Remove ${item.title}`}
                  >
                    <FaTrashAlt className="h-2.5 w-2.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyListings;
