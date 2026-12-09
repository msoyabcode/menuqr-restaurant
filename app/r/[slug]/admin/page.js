// login nahi to login page par bhejne ke liye
import { redirect } from "next/navigation";
// database, login aur stats
import dbConnect from "@/lib/db";
import { getCurrentOwner } from "@/lib/auth";
import { getDashboardStats } from "@/lib/dashboardStats";
// dashboard ke tukde
import StatCard from "@/components/admin/StatCard";
import RecentOrdersList from "@/components/admin/RecentOrdersList";

// browser tab ka title
export const metadata = {
  title: "Dashboard",
};

// dashboard: stats server par database se nikalte hain
export default async function AdminDashboardPage() {
  // login nahi hai to login page par (layout ke alawa yahan bhi check)
  const owner = await getCurrentOwner();
  if (!owner) redirect("/login");

  // stats token ki restaurant id se, URL ke slug se nahi
  await dbConnect();
  const stats = await getDashboardStats(owner.restaurantId);

  return (
    <div className="mx-auto max-w-5xl">
      {/* page ka title */}
      <p className="text-sm text-gray-500">Last 24 hours</p>
      <h1 className="mb-5 text-2xl font-extrabold text-gray-900">
        Dashboard
      </h1>

      {/* 4 cards: mobile par 2, bade screen par 4 */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Orders" value={stats.ordersCount} />
        <StatCard label="Sales" value={`₹${stats.sales}`} />
        <StatCard
          label="Avg time to serve"
          value={stats.avgMinutes === null ? "-" : `${stats.avgMinutes} min`}
        />
        <StatCard
          label="Active now"
          value={stats.activeCount}
          hint={`${stats.newCount} new · ${stats.preparingCount} preparing · ${stats.readyCount} ready`}
        />
      </div>

      {/* recent orders ka white card */}
      <section className="mt-6 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="mb-1 font-extrabold text-gray-900">Recent orders</h2>
        <RecentOrdersList orders={stats.latestOrders} />
      </section>
    </div>
  );
}