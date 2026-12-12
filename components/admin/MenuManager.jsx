// "use client";

// // state yaad rakhne ke liye
// import { useState } from "react";
// // photo dikhane ke liye
// import Image from "next/image";
// // login khatam ho to login page par bhejne ke liye
// import { useRouter } from "next/navigation";
// // naya item ka form
// import AddMenuItemForm from "@/components/admin/AddMenuItemForm";
// // photo chhoti karne ka function
// import { shrinkPhoto } from "@/lib/shrinkPhoto";


// // page se items ki list aati hai
// export default function MenuManager({ initialItems }) {
//   const router = useRouter();

//   // items ki list, badlav yahan dikhte hain
//   const [items, setItems] = useState(initialItems);
//   // kis item ka badlav abhi server par ja raha hai
//   const [updatingId, setUpdatingId] = useState(null);
//   // error ka message
//   const [menuError, setMenuError] = useState("");
//   // kis item ka price abhi edit ho raha hai, aur jo type kiya
//   const [editingPriceId, setEditingPriceId] = useState(null);
//   const [priceDraft, setPriceDraft] = useState("");
//   // naya item ka form khula hai ya nahi
//   const [isAddFormOpen, setIsAddFormOpen] = useState(false);
//   // kis item ke delete ki pushti maangi ja rahi hai
//   const [confirmDeleteId, setConfirmDeleteId] = useState(null);
//     // kis item ki photo abhi upload ho rahi hai
//   const [photoUploadingId, setPhotoUploadingId] = useState(null);


//   // server ko badlav bhejne wala function, kaam ho to true wapas
//   const updateItem = async (id, changes) => {
//     // koi aur badlav chal raha hai to ruko
//     if (updatingId) return false;

//     setUpdatingId(id);
//     setMenuError("");

//     try {
//       const res = await fetch(`/api/admin/menu/${id}`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(changes),
//       });
//       const data = await res.json();

//       // login khatam ho gaya to login page par bhejo
//       if (res.status === 401) {
//         router.push("/login");
//         return false;
//       }

//       // fail hua to message dikhao
//       if (!res.ok) {
//         setMenuError(data.error || "Could not update item");
//         return false;
//       }

//             // server ne jo naya value diya wahi list mein rakho
//       setItems((prev) =>
//         prev.map((i) =>
//           i.id === id
//             ? {
//                 ...i,
//                 isAvailable: data.isAvailable,
//                 price: data.price,
//                 image: data.image || "",
//               }
//             : i
//         )
//       );
//       return true;
//     } catch (error) {
//       setMenuError("Network problem, please try again");
//       return false;
//     } finally {
//       setUpdatingId(null);
//     }
//   };

//     // photo chunne par ye chalta hai: chhoti karo, upload karo, item mein link save karo
//   const uploadPhoto = async (item, event) => {
//     // chuni hui file, aur input ko khali kar do taaki wahi photo dobara chun sako
//     const input = event.target;
//     const file = input.files?.[0];
//     input.value = "";

//     // file nahi chuni ya pehle se upload ho raha hai
//     if (!file || photoUploadingId) return;

//     // photo hi honi chahiye
//     if (!file.type.startsWith("image/")) {
//       setMenuError("Please choose a photo");
//       return;
//     }

//     setPhotoUploadingId(item.id);
//     setMenuError("");

//     try {
//       // browser mein photo chhoti karo
//       const blob = await shrinkPhoto(file);
//       if (!blob) throw new Error("Could not shrink photo");

//       // chhoti photo server ko bhejo
//       const res = await fetch("/api/admin/images", {
//         method: "POST",
//         headers: { "Content-Type": blob.type },
//         body: blob,
//       });
//       const data = await res.json();

//       // login khatam ho gaya
//       if (res.status === 401) {
//         router.push("/login");
//         return;
//       }

//       // upload fail hua
//       if (!res.ok) {
//         setMenuError(data.error || "Could not upload photo");
//         return;
//       }

//       // item mein photo ka naya link save karo
//       await updateItem(item.id, { image: data.url });
//     } catch (error) {
//       // photo padh hi nahi payi (jaise HEIC format)
//       setMenuError("Could not read this photo. Please try a JPG or PNG.");
//     } finally {
//       setPhotoUploadingId(null);
//     }
//   };

//   // item hatane wala function
//   const deleteItem = async (id) => {
//     // koi aur kaam chal raha hai to ruko
//     if (updatingId) return;

//     setUpdatingId(id);
//     setMenuError("");

//     try {
//       const res = await fetch(`/api/admin/menu/${id}`, { method: "DELETE" });

//       // login khatam ho gaya
//       if (res.status === 401) {
//         router.push("/login");
//         return;
//       }

//       // fail hua to message dikhao
//       if (!res.ok) {
//         const data = await res.json();
//         setMenuError(data.error || "Could not delete item");
//         return;
//       }

//       // list se hata do aur pushti band
//       setItems((prev) => prev.filter((i) => i.id !== id));
//       setConfirmDeleteId(null);
//     } catch (error) {
//       setMenuError("Network problem, please try again");
//     } finally {
//       setUpdatingId(null);
//     }
//   };

//   // price edit shuru karna
//   const startEditingPrice = (item) => {
//     setEditingPriceId(item.id);
//     setPriceDraft(String(item.price));
//   };

//   // price save karna, sahi gaya to edit band
//   const savePrice = async (item) => {
//     const ok = await updateItem(item.id, { price: priceDraft });
//     if (ok) setEditingPriceId(null);
//   };

//   // naya item ban gaya: list mein sabse upar jodo aur form band
//   const handleItemCreated = (newItem) => {
//     setItems((prev) => [newItem, ...prev]);
//     setIsAddFormOpen(false);
//   };

//   return (
//     <div>
//       {/* "+ Add menu item" button, form khula ho to chhupa do */}
//       {!isAddFormOpen && (
//         <button
//           onClick={() => setIsAddFormOpen(true)}
//           className="mb-4 h-12 rounded-xl bg-orange-600 px-5 font-bold text-white"
//         >
//           + Add menu item
//         </button>
//       )}

//       {/* naya item ka form */}
//       {isAddFormOpen && (
//         <AddMenuItemForm
//           onCreated={handleItemCreated}
//           onCancel={() => setIsAddFormOpen(false)}
//         />
//       )}

//       {/* error ho to laal message */}
//       {menuError && (
//         <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
//           {menuError}
//         </p>
//       )}

//       {/* items ka white card */}
//       <div className="rounded-2xl bg-white p-2 shadow-sm md:p-4">
//         {items.length === 0 && (
//           <p className="py-8 text-center text-sm text-gray-500">
//             No menu items yet
//           </p>
//         )}

//         {items.map((item) => (
//           <div
//             key={item.id}
//             className="border-b border-gray-100 p-3 last:border-b-0"
//           >
//             {/* item ki row, band item halka dikhe */}
//             <div
//               className={`flex flex-wrap items-center gap-3 ${
//                 item.isAvailable ? "" : "opacity-60"
//               }`}
//             >
//               {/* photo, na ho to grey dabba */}
//               {item.image ? (
//                 <Image
//                   src={item.image}
//                   alt={item.name}
//                   width={48}
//                   height={48}
//                   className="h-12 w-12 shrink-0 rounded-xl object-cover"
//                 />
//               ) : (
//                 <div className="h-12 w-12 shrink-0 rounded-xl bg-gray-200" />
//               )}

//               {/* naam, veg dot, category */}
//               <div className="min-w-0 flex-1 basis-40">
//                 <div className="flex items-center gap-2">
//                   <span
//                     className={`h-2.5 w-2.5 shrink-0 rounded-full ${
//                       item.isVeg ? "bg-green-600" : "bg-red-600"
//                     }`}
//                   />
//                   <p className="truncate font-bold text-gray-900">{item.name}</p>
//                 </div>
//                 <p className="text-xs text-gray-500">
//                   {item.category || "No category"}
//                   {!item.isAvailable && " · Hidden from customers"}
//                 </p>
//               </div>

//               {/* price: edit ho raha ho to input, warna price aur Edit */}
//               {editingPriceId === item.id ? (
//                 <div className="flex items-center gap-2">
//                   <input
//                     type="number"
//                     inputMode="numeric"
//                     min="1"
//                     value={priceDraft}
//                     onChange={(e) => setPriceDraft(e.target.value)}
//                     className="h-10 w-24 rounded-lg border border-gray-300 px-2 text-gray-900 outline-none focus:border-orange-600"
//                   />
//                   <button
//                     onClick={() => savePrice(item)}
//                     disabled={updatingId === item.id}
//                     className="h-10 rounded-lg bg-orange-600 px-3 text-sm font-bold text-white disabled:opacity-60"
//                   >
//                     Save
//                   </button>
//                   <button
//                     onClick={() => setEditingPriceId(null)}
//                     className="h-10 rounded-lg px-2 text-sm font-semibold text-gray-600"
//                   >
//                     Cancel
//                   </button>
//                 </div>
//               ) : (
//                 <div className="flex items-center gap-2">
//                   <p className="w-16 font-bold text-gray-900">₹{item.price}</p>
//                   <button
//                     onClick={() => startEditingPrice(item)}
//                     className="h-10 rounded-lg px-2 text-sm font-semibold text-orange-600"
//                   >
//                     Edit
//                   </button>
//                 </div>
//               )}

//               {/* Delete button: dabane par neeche pushti aati hai */}
//               <button
//                 onClick={() => setConfirmDeleteId(item.id)}
//                 className="h-10 rounded-lg px-2 text-sm font-semibold text-red-600"
//               >
//                 Delete
//               </button>

//               {/* ON/OFF toggle */}
//               <button
//                 role="switch"
//                 aria-checked={item.isAvailable}
//                 aria-label={`${item.name} available`}
//                 disabled={updatingId === item.id}
//                 onClick={() =>
//                   updateItem(item.id, { isAvailable: !item.isAvailable })
//                 }
//                 className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-60 ${
//                   item.isAvailable ? "bg-green-600" : "bg-gray-300"
//                 }`}
//               >
//                 <span
//                   className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
//                     item.isAvailable ? "left-6" : "left-1"
//                   }`}
//                 />
//               </button>
//             </div>

//             {/* delete ki pushti: sirf us item ke neeche jiska Delete dabaya */}
//             {confirmDeleteId === item.id && (
//               <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-red-50 p-3">
//                 <p className="flex-1 basis-48 text-sm font-semibold text-red-700">
//                   Delete {item.name}? This cannot be undone.
//                 </p>
//                 <button
//                   onClick={() => deleteItem(item.id)}
//                   disabled={updatingId === item.id}
//                   className="h-10 rounded-lg bg-red-600 px-4 text-sm font-bold text-white disabled:opacity-60"
//                 >
//                   {updatingId === item.id ? "Deleting..." : "Yes, delete"}
//                 </button>
//                 <button
//                   onClick={() => setConfirmDeleteId(null)}
//                   className="h-10 rounded-lg px-3 text-sm font-semibold text-gray-700"
//                 >
//                   Cancel
//                 </button>
//               </div>
//             )}
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }







"use client";

// state yaad rakhne ke liye
import { useState } from "react";
// photo dikhane ke liye
import Image from "next/image";
// login khatam ho to login page par bhejne ke liye
import { useRouter } from "next/navigation";
// naya item ka form
import AddMenuItemForm from "@/components/admin/AddMenuItemForm";
// photo chhoti karne ka function
import { shrinkPhoto } from "@/lib/shrinkPhoto";

// page se items ki list aati hai
export default function MenuManager({ initialItems }) {
  const router = useRouter();

  // items ki list, badlav yahan dikhte hain
  const [items, setItems] = useState(initialItems);
  // kis item ka badlav abhi server par ja raha hai
  const [updatingId, setUpdatingId] = useState(null);
  // kis item ki photo abhi upload ho rahi hai
  const [photoUploadingId, setPhotoUploadingId] = useState(null);
  // error ka message
  const [menuError, setMenuError] = useState("");
  // kis item ka price abhi edit ho raha hai, aur jo type kiya
  const [editingPriceId, setEditingPriceId] = useState(null);
  const [priceDraft, setPriceDraft] = useState("");
  // naya item ka form khula hai ya nahi
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  // kis item ke delete ki pushti maangi ja rahi hai
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // server ko badlav bhejne wala function (price, available ya photo), kaam ho to true wapas
  const updateItem = async (id, changes) => {
    // koi aur badlav chal raha hai to ruko
    if (updatingId) return false;

    setUpdatingId(id);
    setMenuError("");

    try {
      // PATCH bhejo
      const res = await fetch(`/api/admin/menu/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      const data = await res.json();

      // login khatam ho gaya to login page par bhejo
      if (res.status === 401) {
        router.push("/login");
        return false;
      }

      // fail hua to message dikhao
      if (!res.ok) {
        setMenuError(data.error || "Could not update item");
        return false;
      }

      // server ne jo naya value diya wahi list mein rakho, photo bhi
      setItems((prev) =>
        prev.map((i) =>
          i.id === id
            ? {
                ...i,
                isAvailable: data.isAvailable,
                price: data.price,
                image: data.image || "",
              }
            : i
        )
      );
      return true;
    } catch (error) {
      // internet ya server band
      setMenuError("Network problem, please try again");
      return false;
    } finally {
      // badlav khatam
      setUpdatingId(null);
    }
  };

  // photo chunne par ye chalta hai: chhoti karo, upload karo, item mein link save karo
  const uploadPhoto = async (item, event) => {
    // chuni hui file, aur input ko khali kar do taaki wahi photo dobara chun sako
    const input = event.target;
    const file = input.files?.[0];
    input.value = "";

    // file nahi chuni ya pehle se upload ho raha hai
    if (!file || photoUploadingId) return;

    // photo hi honi chahiye
    if (!file.type.startsWith("image/")) {
      setMenuError("Please choose a photo");
      return;
    }

    setPhotoUploadingId(item.id);
    setMenuError("");

    try {
      // browser mein photo chhoti karo
      const blob = await shrinkPhoto(file);
      if (!blob) throw new Error("Could not shrink photo");

      // chhoti photo server ko bhejo
      const res = await fetch("/api/admin/images", {
        method: "POST",
        headers: { "Content-Type": blob.type },
        body: blob,
      });
      const data = await res.json();

      // login khatam ho gaya
      if (res.status === 401) {
        router.push("/login");
        return;
      }

      // upload fail hua
      if (!res.ok) {
        setMenuError(data.error || "Could not upload photo");
        return;
      }

      // item mein photo ka naya link save karo
      await updateItem(item.id, { image: data.url });
    } catch (error) {
      // photo padh hi nahi payi (jaise HEIC format)
      setMenuError("Could not read this photo. Please try a JPG or PNG.");
    } finally {
      setPhotoUploadingId(null);
    }
  };

  // item hatane wala function
  const deleteItem = async (id) => {
    // koi aur kaam chal raha hai to ruko
    if (updatingId) return;

    setUpdatingId(id);
    setMenuError("");

    try {
      const res = await fetch(`/api/admin/menu/${id}`, { method: "DELETE" });

      // login khatam ho gaya
      if (res.status === 401) {
        router.push("/login");
        return;
      }

      // fail hua to message dikhao
      if (!res.ok) {
        const data = await res.json();
        setMenuError(data.error || "Could not delete item");
        return;
      }

      // list se hata do aur pushti band
      setItems((prev) => prev.filter((i) => i.id !== id));
      setConfirmDeleteId(null);
    } catch (error) {
      setMenuError("Network problem, please try again");
    } finally {
      setUpdatingId(null);
    }
  };

  // price edit shuru karna
  const startEditingPrice = (item) => {
    setEditingPriceId(item.id);
    setPriceDraft(String(item.price));
  };

  // price save karna, sahi gaya to edit band
  const savePrice = async (item) => {
    const ok = await updateItem(item.id, { price: priceDraft });
    if (ok) setEditingPriceId(null);
  };

    // naya item ban gaya: list mein sabse upar jodo, form band, photo ka message ho to dikhao
  const handleItemCreated = (newItem, notice) => {
    setItems((prev) => [newItem, ...prev]);
    setIsAddFormOpen(false);
    setMenuError(notice || "");
  };

  return (
    <div>
      {/* "+ Add menu item" button, form khula ho to chhupa do */}
      {!isAddFormOpen && (
        <button
          onClick={() => setIsAddFormOpen(true)}
          className="mb-4 h-12 rounded-xl bg-orange-600 px-5 font-bold text-white"
        >
          + Add menu item
        </button>
      )}

      {/* naya item ka form */}
      {isAddFormOpen && (
        <AddMenuItemForm
          onCreated={handleItemCreated}
          onCancel={() => setIsAddFormOpen(false)}
        />
      )}

      {/* error ho to laal message */}
      {menuError && (
        <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {menuError}
        </p>
      )}

      {/* items ka white card */}
      <div className="rounded-2xl bg-white p-2 shadow-sm md:p-4">
        {items.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-500">
            No menu items yet
          </p>
        )}

        {items.map((item) => (
          <div
            key={item.id}
            className="border-b border-gray-100 p-3 last:border-b-0"
          >
            {/* item ki row, band item halka dikhe */}
            <div
              className={`flex flex-wrap items-center gap-3 ${
                item.isAvailable ? "" : "opacity-60"
              }`}
            >
              {/* photo, na ho to grey dabba; hamari apni photo (/api/) unoptimized dikhti hai */}
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.name}
                  width={48}
                  height={48}
                  unoptimized={item.image.startsWith("/api/")}
                  className="h-12 w-12 shrink-0 rounded-xl object-cover"
                />
              ) : (
                <div className="h-12 w-12 shrink-0 rounded-xl bg-gray-200" />
              )}

              {/* naam, veg dot, category */}
              <div className="min-w-0 flex-1 basis-40">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      item.isVeg ? "bg-green-600" : "bg-red-600"
                    }`}
                  />
                  <p className="truncate font-bold text-gray-900">{item.name}</p>
                </div>
                <p className="text-xs text-gray-500">
                  {item.category || "No category"}
                  {!item.isAvailable && " · Hidden from customers"}
                </p>
              </div>

              {/* price: edit ho raha ho to input, warna price aur Edit */}
              {editingPriceId === item.id ? (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    value={priceDraft}
                    onChange={(e) => setPriceDraft(e.target.value)}
                    className="h-10 w-24 rounded-lg border border-gray-300 px-2 text-gray-900 outline-none focus:border-orange-600"
                  />
                  <button
                    onClick={() => savePrice(item)}
                    disabled={updatingId === item.id}
                    className="h-10 rounded-lg bg-orange-600 px-3 text-sm font-bold text-white disabled:opacity-60"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingPriceId(null)}
                    className="h-10 rounded-lg px-2 text-sm font-semibold text-gray-600"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <p className="w-16 font-bold text-gray-900">₹{item.price}</p>
                  <button
                    onClick={() => startEditingPrice(item)}
                    className="h-10 rounded-lg px-2 text-sm font-semibold text-orange-600"
                  >
                    Edit
                  </button>
                </div>
              )}

              {/* photo chunne ka button: label dabane par file chooser khulta hai */}
              <label
                className={`flex h-10 cursor-pointer items-center rounded-lg px-2 text-sm font-semibold text-orange-600 focus-within:ring-2 focus-within:ring-orange-400 ${
                  photoUploadingId === item.id ? "opacity-60" : ""
                }`}
              >
                {photoUploadingId === item.id
                  ? "Uploading..."
                  : item.image
                  ? "Change photo"
                  : "Add photo"}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={Boolean(photoUploadingId) || updatingId === item.id}
                  onChange={(e) => uploadPhoto(item, e)}
                />
              </label>

              {/* Delete button: dabane par neeche pushti aati hai */}
              <button
                onClick={() => setConfirmDeleteId(item.id)}
                className="h-10 rounded-lg px-2 text-sm font-semibold text-red-600"
              >
                Delete
              </button>

              {/* ON/OFF toggle */}
              <button
                role="switch"
                aria-checked={item.isAvailable}
                aria-label={`${item.name} available`}
                disabled={updatingId === item.id}
                onClick={() =>
                  updateItem(item.id, { isAvailable: !item.isAvailable })
                }
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-60 ${
                  item.isAvailable ? "bg-green-600" : "bg-gray-300"
                }`}
              >
                {/* chhota gol knob, ON ho to right mein */}
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                    item.isAvailable ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>

            {/* delete ki pushti: sirf us item ke neeche jiska Delete dabaya */}
            {confirmDeleteId === item.id && (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-red-50 p-3">
                <p className="flex-1 basis-48 text-sm font-semibold text-red-700">
                  Delete {item.name}? This cannot be undone.
                </p>
                <button
                  onClick={() => deleteItem(item.id)}
                  disabled={updatingId === item.id}
                  className="h-10 rounded-lg bg-red-600 px-4 text-sm font-bold text-white disabled:opacity-60"
                >
                  {updatingId === item.id ? "Deleting..." : "Yes, delete"}
                </button>
                <button
                  onClick={() => setConfirmDeleteId(null)}
                  className="h-10 rounded-lg px-3 text-sm font-semibold text-gray-700"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}