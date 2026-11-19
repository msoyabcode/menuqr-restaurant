"use client";


import { useState } from "react";
// har item ka card
import MenuCard from "@/components/MenuCard";

// page.js se items ki list prop mein aati hai
export default function MenuWithFilter({ items }) {
  
  const [filter, setFilter] = useState("All");

  // filter ke hisaab se items chhaanto
  const filteredItems = items.filter((item) => {
    if(filter == "All"){
      return true;
    }else if (filter == "Veg"){
      return item.isVeg;
    }else{
      return !item.isVeg;
    }
  });

  return (
    // do cheezein (buttons aur grid) return karni hain, isliye <> </> mein lapeta
    <>
    
      <div className="flex gap-2 px-4 py-3">

        <button
          onClick={() => setFilter("All")}
          className={`rounded-full px-4 py-2 text-sm text-black font-semibold shadow ${
            filter === "All" ? "bg-gray-900 text-white" : "bg-white"
          }`}
        >
          All
        </button>

        {/* Veg button */}
        <button
          onClick={() => setFilter("Veg")}
          className={`rounded-full px-4 py-2 text-sm text-black font-semibold shadow ${
            filter === "Veg" ? "bg-gray-900 text-white" : "bg-white"
          }`}
        >
          Veg
        </button>

        {/* Non-veg button */}
        <button
          onClick={() => setFilter("Non-veg")}
          className={`rounded-full px-4 py-2 text-sm text-black font-semibold shadow ${
            filter === "Non-veg" ? "bg-gray-900 text-white" : "bg-white"
          }`}
        >
          Non-veg
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 md:grid-cols-4">
        {/* ab saare items nahi, sirf chhaante hue items ke cards */}
        {filteredItems.map((item) => (
          <MenuCard key={item._id} item={item} />
        ))}
      </div>
    </>
  );
}