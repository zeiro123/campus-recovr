import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { Spinner } from "flowbite-react";
import {
  FaArrowLeft,
  FaCommentDots,
  FaEye,
  FaMapMarkerAlt,
  FaTag,
} from "react-icons/fa";
import {
  useGetSingleListingQuery,
  useSetListingStatusMutation,
} from "../../redux/api/api";
import { useStartChatMutation } from "../../redux/api/chatApi";
import ItemPhoto from "../../components/item/ItemPhoto";
import VerifiedBadge from "../../components/verification/VerifiedBadge";
import { getSessionUser } from "../../auth/auth";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { conditionLabel, money } from "./Market";

const SingleListing = () => {
  const { listingId } = useParams();
  const navigate = useNavigate();
  const user = getSessionUser();

  const { data, isLoading } = useGetSingleListingQuery(listingId as string);
  const [startChat, { isLoading: startingChat }] = useStartChatMutation();
  const [setStatus, { isLoading: updating }] = useSetListingStatusMutation();

  const listing = data?.data;
  const isOwner = Boolean(user && listing?.sellerId === user.id);

  if (isLoading) {
    return (
      <div className="page grid place-items-center py-24">
        <Spinner size="lg" className="text-accent" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="page">
        <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
          <div className="card p-8">
            <h1 className="text-[1.25rem] font-semibold text-ink">
              Listing not found
            </h1>
            <p className="mt-2 text-[13.5px] text-ink-dim">
              It may have been sold or removed by the seller.
            </p>
            <Link to="/market" className="btn btn-outline mt-6">
              Back to market
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const openChat = async () => {
    if (!listing.seller?.id) return;
    try {
      const res = await startChat({
        userId: listing.seller.id,
        item: { name: listing.title, type: "listing" },
      }).unwrap();
      const chatId = res?.data?.id;
      if (chatId) navigate(`/messages/${chatId}`);
      else toast.error("Could not open the conversation.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const changeStatus = async (status: string) => {
    try {
      await setStatus({ id: listing.id, status }).unwrap();
      toast.success(`Listing marked ${status.toLowerCase()}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="page pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <Link
          to="/market"
          className="inline-flex items-center gap-2 text-[13px] font-medium text-ink-mute transition-colors hover:text-ink"
        >
          <FaArrowLeft className="h-3 w-3" />
          Back to market
        </Link>
      </div>

      <div className="mx-auto mt-5 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <div>
            <div className="overflow-hidden rounded-xl border border-line bg-surface-2">
              <ItemPhoto
                src={listing.img}
                alt={listing.title}
                className="aspect-[4/3] w-full"
              />
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge badge-neutral">
                  {conditionLabel[listing.condition] || listing.condition}
                </span>
                {listing.status === "RESERVED" && (
                  <span className="badge badge-warn">Reserved</span>
                )}
                {listing.status === "SOLD" && (
                  <span className="badge badge-neutral">Sold</span>
                )}
              </div>
              <h1 className="mt-3 text-[1.6rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
                {listing.title}
              </h1>
              <p className="mt-2 text-[1.75rem] font-semibold tabular-nums text-ink">
                {money(listing.priceCents, listing.currency)}
              </p>
            </div>

            <dl className="divide-y divide-line rounded-xl border border-line bg-surface px-4">
              {listing.location && (
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="flex items-center gap-2 text-[13px] text-ink-mute">
                    <FaMapMarkerAlt className="h-3 w-3" />
                    Collection
                  </dt>
                  <dd className="text-[13.5px] font-medium text-ink">
                    {listing.location}
                  </dd>
                </div>
              )}
              {listing.category?.name && (
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="flex items-center gap-2 text-[13px] text-ink-mute">
                    <FaTag className="h-3 w-3" />
                    Category
                  </dt>
                  <dd className="text-[13.5px] font-medium text-ink">
                    {listing.category.name}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="flex items-center gap-2 text-[13px] text-ink-mute">
                  <FaEye className="h-3 w-3" />
                  Views
                </dt>
                <dd className="text-[13.5px] font-medium tabular-nums text-ink">
                  {listing.views ?? 0}
                </dd>
              </div>
            </dl>

            {listing.description && (
              <div>
                <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-mute">
                  Description
                </h2>
                <p className="mt-2 whitespace-pre-line text-[14px] leading-relaxed text-ink-dim">
                  {listing.description}
                </p>
              </div>
            )}

            {/* Seller */}
            <div className="card p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-ink/[0.06] text-[12px] font-semibold text-ink-dim">
                  {(listing.seller?.name || listing.seller?.username || "S")
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-ink">
                    {listing.seller?.name ||
                      listing.seller?.username ||
                      "Student"}
                  </p>
                  <div className="mt-1">
                    <VerifiedBadge
                      status={listing.seller?.verification?.status}
                      showUnverified
                    />
                  </div>
                </div>
              </div>

              {isOwner ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => changeStatus("RESERVED")}
                    disabled={updating || listing.status === "RESERVED"}
                    className="btn btn-outline btn-sm"
                  >
                    Mark reserved
                  </button>
                  <button
                    type="button"
                    onClick={() => changeStatus("SOLD")}
                    disabled={updating || listing.status === "SOLD"}
                    className="btn btn-primary btn-sm"
                  >
                    Mark sold
                  </button>
                  <Link to="/dashboard/myListings" className="btn btn-ghost btn-sm">
                    My listings
                  </Link>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={openChat}
                  disabled={startingChat}
                  className="btn btn-brand mt-4 w-full"
                >
                  {startingChat ? (
                    <Spinner size="sm" className="text-accent-ink" />
                  ) : (
                    <FaCommentDots className="h-3.5 w-3.5" />
                  )}
                  Message the seller
                </button>
              )}
            </div>

            <p className="text-[12px] leading-relaxed text-ink-mute">
              Meet in a public place on campus, check the item before paying,
              and keep the conversation on Campus RecovR.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleListing;
