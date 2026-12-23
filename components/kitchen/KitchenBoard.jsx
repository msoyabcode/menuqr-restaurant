"use client";

// state, timer aur function yaad rakhne ke liye
import { useState, useEffect, useCallback } from "react";
// login khatam hone par login page par bhejne ke liye
import { useRouter } from "next/navigation";
// ek order ka card
import OrderTicket from "@/components/kitchen/OrderTicket";
// logout ka button
import LogoutButton from "@/components/auth/LogoutButton";

// kitne milisecond baad orders dobara maangne hain (5 second)
const POLL_INTERVAL_MS = 5000;

// Clear table ki pushti kitni der tak khuli rahe (4 second)
const CONFIRM_MS = 4000;

// teeno columns ki jankari ek jagah: naam, rang, agla status, button ka text
const KITCHEN_COLUMNS = [
  {
    status: "placed",
    title: "New orders",
    nextStatus: "preparing",
    buttonLabel: "Start preparing",
    borderClass: "border-orange-600",
    buttonClass: "bg-orange-600 text-white",
    dotClass: "bg-orange-600",
    tabActiveClass: "bg-orange-600 text-white",
  },
  {
    status: "preparing",
    title: "Preparing",
    nextStatus: "ready",
    buttonLabel: "Mark ready",
    borderClass: "border-amber-500",
    buttonClass: "bg-green-600 text-white",
    dotClass: "bg-amber-500",
    tabActiveClass: "bg-amber-500 text-gray-900",
  },
  {
    status: "ready",
    title: "Ready to serve",
    nextStatus: "served",
    buttonLabel: "Mark served",
    borderClass: "border-green-600",
    buttonClass: "bg-gray-900 text-white",
    dotClass: "bg-green-600",
    tabActiveClass: "bg-green-600 text-white",
  },
];

// page se restaurant ka slug aur naam aate hain
export default function KitchenBoard({ restaurantSlug, restaurantName }) {
  // session khatam ho to login page par bhejne ke liye
  const router = useRouter();

  // server se aaye saare active orders
  const [orders, setOrders] = useState([]);
  // khuli tables: kitne orders, total, aur sab serve hue ya nahi
  const [openTables, setOpenTables] = useState([]);
  // mobile par kaun sa tab khula hai
  const [activeTab, setActiveTab] = useState("placed");
  // pehli baar orders aa rahe hain ya nahi
  const [isLoading, setIsLoading] = useState(true);
  // server se baat nahi ho pa rahi to true
  const [hasConnectionError, setHasConnectionError] = useState(false);
  // kis order ka status abhi badal raha hai (koi nahi to null)
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  // status ya table clear mein error aaye to message
  const [actionError, setActionError] = useState("");
  // kis table ke Clear table ki pushti maangi ja rahi hai
  const [confirmTableNo, setConfirmTableNo] = useState(null);
  // kaun si table abhi clear ho rahi hai
  const [clearingTableNo, setClearingTableNo] = useState(null);

  // server se active orders aur khuli tables maangne wala function
  const loadOrders = useCallback(async () => {
    try {
      // dono ek saath maango: orders aur khuli tables
      const [ordersRes, tablesRes] = await Promise.all([
        fetch(`/api/orders?restaurant=${encodeURIComponent(restaurantSlug)}`, {
          cache: "no-store",
        }),
        fetch("/api/admin/tables", { cache: "no-store" }),
      ]);

      // login khatam ho gaya to login page par bhejo
      if (ordersRes.status === 401 || tablesRes.status === 401) {
        router.push("/login");
        return;
      }

      // orders ne error diya to catch mein bhejo
      if (!ordersRes.ok) throw new Error("Could not load orders");

      // orders ko state mein rakho
      setOrders(await ordersRes.json());
      // tables mile to rakho, na mile to purani rehne do
      if (tablesRes.ok) setOpenTables(await tablesRes.json());
      // connection theek hai
      setHasConnectionError(false);
    } catch (error) {
      // internet ya server band, Offline badge dikhao
      setHasConnectionError(true);
    } finally {
      // pehli loading khatam
      setIsLoading(false);
    }
  }, [restaurantSlug, router]);

  // page khulte hi orders lao, phir har 5 second mein dobara
  useEffect(() => {
    // pehli baar turant
    loadOrders();
    // har 5 second mein dohrao
    const timerId = setInterval(loadOrders, POLL_INTERVAL_MS);
    // page band ho to timer rok do, warna peeche chalta rahega
    return () => clearInterval(timerId);
  }, [loadOrders]);

  // pushti maangne ke baad kuch der mein apne aap wapas normal button
  useEffect(() => {
    if (confirmTableNo === null) return;
    const timerId = setTimeout(() => setConfirmTableNo(null), CONFIRM_MS);
    return () => clearTimeout(timerId);
  }, [confirmTableNo]);

  // order ko agle status par bhejne wala function
  const moveOrderToNextStatus = async (order, nextStatus) => {
    // koi aur order update ho raha hai to ruko
    if (updatingOrderId) return;

    // is order ko "updating" mark karo, purana error saaf
    setUpdatingOrderId(order._id);
    setActionError("");

    try {
      // server ko naya status bhejo
      const res = await fetch(`/api/orders/${order._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      // server ka jawab padho
      const data = await res.json();

      // login khatam ho gaya to login page par bhejo
      if (res.status === 401) {
        router.push("/login");
        return;
      }

      // fail hua to message dikhao
      if (!res.ok) {
        setActionError(data.error || "Could not update order");
      }

      // chahe success ho ya fail, list taaza karo, taaki screen sach dikhaye
      await loadOrders();
    } catch (error) {
      // internet ya server band
      setActionError("Network problem, please try again");
    } finally {
      // update khatam, button wapas chalu
      setUpdatingOrderId(null);
    }
  };

  // table clear karne wala function: pehla tap pushti, doosra tap asli kaam
  const handleClearTable = async (tableNumber) => {
    // pehla tap: pushti maango
    if (confirmTableNo !== tableNumber) {
      setConfirmTableNo(tableNumber);
      return;
    }

    // koi aur table clear ho rahi hai to ruko
    if (clearingTableNo !== null) return;

    // doosra tap: asli kaam
    setClearingTableNo(tableNumber);
    setConfirmTableNo(null);
    setActionError("");

    try {
      // server ko table clear karne ko kaho
      const res = await fetch(`/api/admin/tables/${tableNumber}/clear`, {
        method: "POST",
      });

      // login khatam ho gaya
      if (res.status === 401) {
        router.push("/login");
        return;
      }

      // fail hua to message dikhao
      if (!res.ok) {
        const data = await res.json();
        setActionError(data.error || "Could not clear table");
      }

      // list taaza karo
      await loadOrders();
    } catch (error) {
      // internet ya server band
      setActionError("Network problem, please try again");
    } finally {
      setClearingTableNo(null);
    }
  };

  return (
    // poora page, light grey background
    <div className="min-h-screen bg-gray-100">
      {/* upar ki dark bar */}
      <header className="bg-gray-900 px-4 py-4 text-white md:px-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            {/* chhota label */}
            <p className="text-xs opacity-80">Kitchen display</p>
            {/* restaurant ka naam */}
            <h1 className="text-xl font-extrabold md:text-2xl">
              {restaurantName}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {/* Live ya Offline badge */}
            <div
              className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${
                hasConnectionError ? "bg-red-500/30" : "bg-green-500/25"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  hasConnectionError ? "bg-red-400" : "bg-green-400"
                }`}
              />
              {hasConnectionError ? "Offline, retrying..." : "Live"}
            </div>
            {/* logout button */}
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* khuli tables ka panel: koi khuli table ho tabhi dikhao */}
      {openTables.length > 0 && (
        <section className="mx-4 mt-4 rounded-2xl bg-white p-4 shadow-sm md:mx-6">
          <h2 className="mb-2 font-extrabold text-gray-900">Open tables</h2>
          <ul className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
            {openTables.map((table) => (
              <li
                key={table.tableNumber}
                className="flex items-center justify-between gap-3 rounded-xl bg-gray-50 p-3"
              >
                {/* left: table, kitne orders aur total */}
                <div>
                  <p className="font-bold text-gray-900">
                    Table {table.tableNumber}
                  </p>
                  <p className="text-xs text-gray-500">
                    {table.orderCount}{" "}
                    {table.orderCount === 1 ? "order" : "orders"} · ₹
                    {table.total}
                  </p>
                </div>

                {/* right: sab serve ho gaya ho to Clear table, warna "In progress" */}
                {table.allServed ? (
                  <button
                    onClick={() => handleClearTable(table.tableNumber)}
                    disabled={clearingTableNo !== null}
                    className={`h-11 rounded-xl px-4 text-sm font-bold disabled:opacity-60 ${
                      confirmTableNo === table.tableNumber
                        ? "bg-red-600 text-white"
                        : "bg-gray-900 text-white"
                    }`}
                  >
                    {clearingTableNo === table.tableNumber
                      ? "Clearing..."
                      : confirmTableNo === table.tableNumber
                      ? "Confirm?"
                      : "Clear table"}
                  </button>
                ) : (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                    In progress
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* tabs: sirf mobile par (md se bade screen par chhup jaate hain) */}
      <div className="flex gap-2 px-4 pt-4 md:hidden">
        {KITCHEN_COLUMNS.map((col) => (
          <button
            key={col.status}
            onClick={() => setActiveTab(col.status)}
            className={`flex-1 rounded-xl px-2 py-3 text-sm font-bold ${
              activeTab === col.status
                ? col.tabActiveClass
                : "bg-white text-gray-900"
            }`}
          >
            {/* tab ka naam aur us status ke kitne orders */}
            {col.title.split(" ")[0]} (
            {orders.filter((o) => o.status === col.status).length})
          </button>
        ))}
      </div>

      {/* error ho to dikhao */}
      {actionError && (
        <p className="mx-4 mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 md:mx-6">
          {actionError}
        </p>
      )}

      {/* pehli baar load ho raha ho to message */}
      {isLoading ? (
        <p className="p-8 text-center text-gray-500">Loading orders...</p>
      ) : (
        // columns: mobile par 1, tablet par 2, bade screen par 3
        <div className="grid gap-4 p-4 md:grid-cols-2 md:p-6 lg:grid-cols-3">
          {KITCHEN_COLUMNS.map((col) => {
            // is column ke orders
            const columnOrders = orders.filter((o) => o.status === col.status);

            return (
              <section
                key={col.status}
                // mobile par sirf chuna hua tab dikhe, md se bade screen par sab
                className={`${
                  activeTab === col.status ? "flex" : "hidden"
                } flex-col gap-3 rounded-2xl bg-gray-200 p-3 md:flex`}
              >
                {/* column ka header: rang ka dot, naam, count */}
                <div className="flex items-center gap-2 px-1">
                  <span className={`h-3 w-3 rounded-full ${col.dotClass}`} />
                  <h2 className="font-extrabold text-gray-900">{col.title}</h2>
                  <span className="ml-auto rounded-full bg-white px-3 py-0.5 text-sm font-bold text-gray-900">
                    {columnOrders.length}
                  </span>
                </div>

                {/* order na ho to message, ho to har order ka card */}
                {columnOrders.length === 0 ? (
                  <p className="py-8 text-center text-sm text-gray-500">
                    No orders here
                  </p>
                ) : (
                  columnOrders.map((order) => (
                    <OrderTicket
                      key={order._id}
                      order={order}
                      column={col}
                      // sirf wahi order "updating" dikhe jo abhi badal raha hai
                      isUpdating={updatingOrderId === order._id}
                      // button dabne par is order ko agle status par bhejo
                      onMoveNext={() =>
                        moveOrderToNextStatus(order, col.nextStatus)
                      }
                    />
                  ))
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}