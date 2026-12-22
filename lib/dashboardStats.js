// order ka model
import Order from "@/models/Order";

// 24 ghante milisecond mein
const DAY_MS = 24 * 60 * 60 * 1000;

// ek restaurant ke pichle 24 ghante ke stats
export async function getDashboardStats(restaurantId) {
  // 24 ghante pehle ka time
  const since = new Date(Date.now() - DAY_MS);

  // is restaurant ke pichle 24 ghante ke orders, naya pehle (lean = seedha plain data)
  const orders = await Order.find({
    restaurant: restaurantId,
    // sirf paid orders, taaki sales mein sirf asli paisa ginta jaye
    paymentStatus: "paid",
    createdAt: { $gte: since },
  })
    .sort({ createdAt: -1 })
    .lean();

  // sales: sab orders ke total ka jod
  const sales = orders.reduce((sum, o) => sum + o.total, 0);

  // jo orders serve ho chuke
  const servedOrders = orders.filter((o) => o.status === "served");

  // average time to serve (minute): served hone ka time (updatedAt) minus order ka time (createdAt)
  const avgMinutes =
    servedOrders.length === 0
      ? null
      : Math.round(
          servedOrders.reduce(
            (sum, o) => sum + (new Date(o.updatedAt) - new Date(o.createdAt)),
            0,
          ) /
            servedOrders.length /
            60000,
        );

  // har status ke kitne orders
  const newCount = orders.filter((o) => o.status === "placed").length;
  const preparingCount = orders.filter((o) => o.status === "preparing").length;
  const readyCount = orders.filter((o) => o.status === "ready").length;

  // sabse naye 5 orders, sirf wahi jankari jo dikhani hai
  const latestOrders = orders.slice(0, 5).map((o) => ({
    id: String(o._id),
    tableNumber: o.tableNumber,
    itemCount: o.items.reduce((sum, i) => sum + i.qty, 0),
    total: o.total,
    status: o.status,
    createdAt: new Date(o.createdAt).toISOString(),
  }));

  return {
    ordersCount: orders.length,
    sales,
    avgMinutes,
    activeCount: newCount + preparingCount + readyCount,
    newCount,
    preparingCount,
    readyCount,
    latestOrders,
  };
}
