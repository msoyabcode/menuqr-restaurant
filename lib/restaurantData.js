// database connect karne wala helper
import dbConnect from "@/lib/db";
// restaurant aur menu item ke models
import Restaurant from "@/models/Restaurant";
import MenuItem from "@/models/MenuItem";

// slug se restaurant dhundho, na mile to null (browser ko dene layak plain data)
export async function getRestaurantBySlug(slug) {
  // pehle database se connect karo
  await dbConnect();

  // slug ko chhote akshar mein karke restaurant dhundho
  const restaurant = await Restaurant.findOne({
    slug: String(slug).toLowerCase(),
  }).lean();

  // nahi mila
  if (!restaurant) return null;

  // ObjectId ko text mein badalke sirf kaam ki cheezein wapas do
  return {
    id: String(restaurant._id),
    name: restaurant.name,
    slug: restaurant.slug,
    currency: restaurant.currency,
    gstRate: restaurant.gstRate,
    tableCount: restaurant.tableCount,
  };
}

// is restaurant ke wo items jo abhi available hain, customer ke menu ke liye
export async function getAvailableMenuItems(restaurantId) {
  // pehle database se connect karo
  await dbConnect();

  // sirf available items
  const docs = await MenuItem.find({
    restaurant: restaurantId,
    isAvailable: true,
  }).lean();

  // MenuCard ko jo fields chahiye wahi, _id text mein
  return docs.map((d) => ({
    _id: String(d._id),
    name: d.name,
    description: d.description || "",
    price: d.price,
    image: d.image || "",
    category: d.category || "",
    isVeg: d.isVeg,
    rating: d.rating,
    prepTime: d.prepTime,
    isAvailable: d.isAvailable,
  }));
}