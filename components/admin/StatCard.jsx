// ek chhota card: upar naam, beech mein bada number, neeche hint
export default function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      {/* card ka naam */}
      <p className="text-xs text-gray-500">{label}</p>
      {/* bada number */}
      <p className="mt-1 text-2xl font-extrabold text-gray-900">{value}</p>
      {/* chhota hint, ho to dikhao */}
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}