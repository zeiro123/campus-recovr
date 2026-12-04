import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Spinner } from "flowbite-react";
import { FaImage, FaShieldAlt } from "react-icons/fa";
import {
  useCategoryQuery,
  useCreateListingMutation,
  useGetMyVerificationQuery,
} from "../../redux/api/api";
import {
  IMAGE_ACCEPT,
  MAX_IMAGE_BYTES,
  formatBytes,
  uploadImageFile,
} from "../../utils/uploadImage";
import { getErrorMessage } from "../../utils/getErrorMessage";

const CONDITIONS = [
  { value: "NEW", label: "New, never used" },
  { value: "LIKE_NEW", label: "Like new" },
  { value: "GOOD", label: "Good, some wear" },
  { value: "FAIR", label: "Fair, visible wear" },
];

const SellItem = () => {
  const navigate = useNavigate();
  const { data: verificationData, isLoading: checking } =
    useGetMyVerificationQuery({});
  const { data: categories } = useCategoryQuery({});
  const [createListing, { isLoading }] = useCreateListingMutation();

  const status = verificationData?.data?.status;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [condition, setCondition] = useState("GOOD");
  const [location, setLocation] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  if (checking) {
    return (
      <div className="page grid place-items-center py-24">
        <Spinner size="lg" className="text-accent" />
      </div>
    );
  }

  // Selling is gated on verification. Browsing is not.
  if (status !== "VERIFIED") {
    return (
      <div className="page">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="card p-8 text-center">
            <div className="mx-auto mb-5 grid h-12 w-12 place-items-center rounded-xl bg-surface-3 text-ink-mute">
              <FaShieldAlt />
            </div>
            <h1 className="text-[1.35rem] font-semibold text-ink">
              Verify your student ID to sell
            </h1>
            <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-ink-dim">
              {status === "PENDING"
                ? "Your student ID is under review. Selling unlocks as soon as it clears."
                : "Buyers need to know they are dealing with a real student. Verification takes one photo and a registration number."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link to="/verify" className="btn btn-brand">
                {status === "PENDING" ? "Check status" : "Verify now"}
              </Link>
              <Link to="/market" className="btn btn-outline">
                Back to market
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (file && file.size > MAX_IMAGE_BYTES) {
      toast.error(`That image is ${formatBytes(file.size)}. Keep it under 5 MB.`);
      return;
    }

    try {
      let img = "";
      if (file) {
        setUploading(true);
        img = await uploadImageFile(file);
        setUploading(false);
      }

      await createListing({
        title,
        description,
        price: Number(price),
        categoryId,
        condition,
        location,
        img,
      }).unwrap();

      toast.success("Listing published");
      navigate("/market");
    } catch (error) {
      setUploading(false);
      toast.error(getErrorMessage(error));
    }
  };

  const busy = isLoading || uploading;

  return (
    <div className="page pb-16">
      <div className="mx-auto max-w-3xl px-4 pt-12 sm:px-6 lg:px-8">
        <Link
          to="/market"
          className="text-[13px] font-medium text-ink-mute transition-colors hover:text-ink"
        >
          Back to market
        </Link>

        <div className="mt-4 border-b border-line pb-6">
          <h1 className="text-[1.75rem] font-semibold tracking-[-0.02em] text-ink">
            List an item
          </h1>
          <p className="mt-1.5 text-[14px] text-ink-dim">
            Your listing shows your verified badge. Meet on campus and inspect
            before paying.
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-5">
          <div className="card p-6">
            <div className="space-y-4">
              <div>
                <label htmlFor="title" className="field-label">
                  What are you selling
                </label>
                <input
                  id="title"
                  className="field"
                  placeholder="Engineering Mathematics textbook"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={120}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="price" className="field-label">
                    Price (USD)
                  </label>
                  <input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    className="field tabular-nums"
                    placeholder="18.50"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="condition" className="field-label">
                    Condition
                  </label>
                  <select
                    id="condition"
                    className="field"
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                  >
                    {CONDITIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="category" className="field-label">
                    Category
                  </label>
                  <select
                    id="category"
                    className="field"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    required
                  >
                    <option value="">Pick a category</option>
                    {(categories?.data ?? []).map(
                      (c: { id: string; name: string }) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label htmlFor="location" className="field-label">
                    Where can buyers collect
                  </label>
                  <input
                    id="location"
                    className="field"
                    placeholder="Main Library"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    maxLength={160}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="description" className="field-label">
                  Description (optional)
                </label>
                <textarea
                  id="description"
                  className="field min-h-28 resize-y"
                  placeholder="Edition, condition notes, what is included"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={2000}
                />
              </div>

              <div>
                <label htmlFor="photo" className="field-label">
                  Photo (optional)
                </label>
                <input
                  id="photo"
                  type="file"
                  accept={IMAGE_ACCEPT}
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="field cursor-pointer file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-accent-ink"
                />
                <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-ink-mute">
                  <FaImage className="h-2.5 w-2.5" />
                  Listings with a photo sell noticeably faster.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Link to="/market" className="btn btn-outline">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? (
                <>
                  <Spinner size="sm" className="text-canvas" />
                  {uploading ? "Uploading photo" : "Publishing"}
                </>
              ) : (
                "Publish listing"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SellItem;
