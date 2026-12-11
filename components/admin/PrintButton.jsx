"use client";

// dabane par browser ka print window khulta hai
export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      // print karte waqt ye button khud print nahi hota
      className="h-11 rounded-xl bg-orange-600 px-5 font-bold text-white print:hidden"
    >
      Print QR codes
    </button>
  );
}