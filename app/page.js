


// ek page se doosre page ka link banane ke liye
import Link from "next/link";

// MenuQR ka pehla page, jo sirf project ka parichay aur demo link dikhata hai
export default function HomePage() {
  return (
    // poori screen, sab kuch beech mein
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-100 p-6 text-center">
      {/* project ka naam */}
      <h1 className="text-4xl font-extrabold text-orange-600">MenuQR</h1>
      {/* ek line ka parichay */}
      <p className="max-w-sm text-gray-600">
        Scan the QR on your table, browse the menu and order without waiting.
      </p>
      {/* demo restaurant ke table 5 ka link */}
      <Link
        href="/r/spice-route/t/5"
        className="rounded-xl bg-orange-600 px-6 py-3 font-bold text-white"
      >
        Try demo (Table 5)
      </Link>
    </main>
  );
}