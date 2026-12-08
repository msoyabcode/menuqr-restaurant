"use client";

// login page par bhejne ke liye
import { useRouter } from "next/navigation";

// logout dabane par cookie hatao aur login page par bhejo
export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    // server se cookie hatwao
    await fetch("/api/auth/logout", { method: "POST" });
    // login page par jao, aur refresh se purana page hatao
    router.push("/login");
    router.refresh();
  };

  return (
    <button
      onClick={handleLogout}
      className="rounded-full bg-white/15 px-3 py-2 text-xs font-semibold text-white"
    >
      Logout
    </button>
  );
}