import {
  FaHeart,
  FaBoxOpen,
  FaExclamationTriangle,
  FaBrain,
  FaChartLine,
} from "react-icons/fa";
import {
  useGetFoundItemsQuery,
  useGetLostItemsQuery,
  useCategoryQuery,
} from "../../redux/api/api";

const SuccessStats = () => {
  const { data: foundData } = useGetFoundItemsQuery({ page: 1, limit: 1 });
  const { data: lostData } = useGetLostItemsQuery({ page: 1, limit: 1 });
  const { data: categoryData } = useCategoryQuery({});

  const foundCount = foundData?.meta?.total || 0;
  const lostCount = lostData?.meta?.total || 0;
  const categoryCount = categoryData?.data?.length || 0;
  const total = foundCount + lostCount;

  const stats = [
    {
      icon: <FaBoxOpen className="h-5 w-5" />,
      number: foundCount.toLocaleString(),
      label: "Found items listed",
      description: "Waiting to be claimed",
    },
    {
      icon: <FaExclamationTriangle className="h-5 w-5" />,
      number: lostCount.toLocaleString(),
      label: "Lost items reported",
      description: "Waiting to be matched",
    },
    {
      icon: <FaHeart className="h-5 w-5" />,
      number: total.toLocaleString(),
      label: "Total reports",
      description: "Every report, all time",
    },
    {
      icon: <FaBrain className="h-5 w-5" />,
      number: String(categoryCount),
      label: "Item categories",
      description: "Searchable by type",
    },
  ];

  return (
    <section className="py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="section-head">
          <span className="eyebrow">
            <FaChartLine />
            Live impact
          </span>
          <h2 className="section-title">Making Connections That Matter</h2>
          <p className="section-sub">
            A live community platform — report items, browse what's been found,
            and let AI help you search. These numbers update in real time.
          </p>
        </div>

        {/* Stats strip — one surface, hairline dividers */}
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
          {stats.map((stat, index) => (
            <div key={index} className="bg-surface px-5 py-7 text-center">
              <div className="text-[1.75rem] font-semibold leading-none tabular-nums tracking-[-0.02em] text-ink">
                {stat.number}
              </div>
              <h3 className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-dim">
                {stat.label}
              </h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-mute">
                {stat.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SuccessStats;
