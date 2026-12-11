"use client";

// state yaad rakhne ke liye
import { useState } from "react";
// page badalne ka sahi tareeka
import Link from "next/link";
// abhi kaun sa page khula hai, wo link highlight karne ke liye
import { usePathname } from "next/navigation";
// logout ka button
import LogoutButton from "@/components/auth/LogoutButton";

// layout se restaurant ka slug aur naam aate hain
export default function AdminSidebar({ restaurantSlug, restaurantName }) {
  const pathname = usePathname();
  // mobile par menu khula hai ya band
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // sidebar ke links, aage ke steps mein yahan naye jodenge
  const navItems = [
    { label: "Dashboard", href: `/r/${restaurantSlug}/admin` },
    { label: "Kitchen screen", href: `/r/${restaurantSlug}/kitchen` },
    { label: "Table QR codes", href: `/r/${restaurantSlug}/admin/qr` },
    { label: "Menu items", href: `/r/${restaurantSlug}/admin/menu` },
  ];

  return (
    // dark sidebar: mobile par upar ki bar, bade screen par left mein poori height
    <aside className="bg-gray-900 text-white md:min-h-screen md:w-60 md:shrink-0 print:hidden">
      {/* upar ki row: naam aur mobile par Menu button */}
      <div className="flex items-center justify-between p-4 md:block md:px-5 md:pt-6">
        <div>
          <p className="text-xl font-extrabold text-orange-400">MenuQR</p>
          <p className="text-xs text-gray-400">{restaurantName}</p>
        </div>
        {/* sirf mobile par dikhta hai */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold md:hidden"
        >
          {isMenuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* links: mobile par menu khulne par, bade screen par hamesha */}
      <div
        className={`${
          isMenuOpen ? "flex" : "hidden"
        } flex-col gap-1 px-3 pb-4 md:flex md:min-h-[70vh] md:pb-6`}
      >
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            // link dabane par mobile menu band
            onClick={() => setIsMenuOpen(false)}
            className={`rounded-xl px-4 py-3 text-sm font-semibold ${
              pathname === item.href
                ? "bg-orange-600 text-white"
                : "text-gray-300 hover:bg-white/10"
            }`}
          >
            {item.label}
          </Link>
        ))}

        {/* logout sabse neeche */}
        <div className="mt-4 md:mt-auto">
          <LogoutButton />
        </div>
      </div>
    </aside>
  );
}