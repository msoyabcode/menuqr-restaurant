"use client";

// state yaad rakhne ke liye
import { useState } from "react";
// login khatam ho to login page par bhejne ke liye
import { useRouter } from "next/navigation";

// naya item ban jaye to onCreated chalega, Cancel par onCancel
export default function AddMenuItemForm({ onCreated, onCancel }) {
  const router = useRouter();

  // form ke saare fields
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [isVeg, setIsVeg] = useState(true);
  // galat hone par message
  const [formError, setFormError] = useState("");
  // bhejte waqt true
  const [isSaving, setIsSaving] = useState(false);

  // form submit hone par ye chalega
  const handleSubmit = async (event) => {
    // page reload hone se roko
    event.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    setFormError("");

    try {
      // server ko naya item bhejo
      const res = await fetch("/api/admin/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, category, price, description, prepTime, isVeg }),
      });
      const data = await res.json();

      // login khatam ho gaya
      if (res.status === 401) {
        router.push("/login");
        return;
      }

      // fail hua to message dikhao
      if (!res.ok) {
        setFormError(data.error || "Could not add item");
        return;
      }

      // ban gaya: list ko batao, form band ho jayega
      onCreated(data);
    } catch (error) {
      // internet ya server band
      setFormError("Network problem, please try again");
    } finally {
      setIsSaving(false);
    }
  };

  // input ki common style
  const inputClass =
    "mt-1 w-full rounded-xl border border-gray-300 px-3 py-3 text-gray-900 outline-none focus:border-orange-600";

  return (
    <form onSubmit={handleSubmit} className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="mb-3 font-extrabold text-gray-900">New menu item</h2>

      {/* mobile par ek column, bade screen par 2 */}
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label htmlFor="item-name" className="text-sm font-semibold text-gray-700">Name</label>
          <input id="item-name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="item-category" className="text-sm font-semibold text-gray-700">Category</label>
          <input id="item-category" maxLength={40} placeholder="Starters, Mains, Drinks..." value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="item-price" className="text-sm font-semibold text-gray-700">Price</label>
          <input id="item-price" required type="number" inputMode="numeric" min="1" value={price} onChange={(e) => setPrice(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="item-prep" className="text-sm font-semibold text-gray-700">Prep time (minutes)</label>
          <input id="item-prep" type="number" inputMode="numeric" min="1" max="120" placeholder="15" value={prepTime} onChange={(e) => setPrepTime(e.target.value)} className={inputClass} />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="item-desc" className="text-sm font-semibold text-gray-700">Description</label>
          <input id="item-desc" maxLength={200} value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} />
        </div>
      </div>

      {/* Veg ya Non-veg chunne ke do button */}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => setIsVeg(true)}
          className={`h-11 flex-1 rounded-xl border-2 text-sm font-bold ${
            isVeg ? "border-green-600 bg-green-50 text-green-700" : "border-gray-200 text-gray-600"
          }`}
        >
          Veg
        </button>
        <button
          type="button"
          onClick={() => setIsVeg(false)}
          className={`h-11 flex-1 rounded-xl border-2 text-sm font-bold ${
            !isVeg ? "border-red-600 bg-red-50 text-red-700" : "border-gray-200 text-gray-600"
          }`}
        >
          Non-veg
        </button>
      </div>

      {/* galat hone par laal message */}
      {formError && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>
      )}

      {/* Save aur Cancel */}
      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          disabled={isSaving}
          className="h-12 flex-1 rounded-xl bg-orange-600 font-bold text-white disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Add item"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="h-12 rounded-xl px-5 font-semibold text-gray-600"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}