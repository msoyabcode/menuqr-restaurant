
// Next.js ka Image component, photo ko optimize karke dikhata hai
import Image from "next/image";

// ek item prop leta hai, jo MenuWithFitler se aata hai
export default function MenuCard({ item }) {
  return (
    // card ka bahar wala dabba: white, gol corners, halka shadow
    // flex flex-col se andar ki cheezein upar se neeche lagti hain
    // h-full se card grid ki poori height leta hai
    <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow">
      {/* photo wala hissa, relative isliye ki rating aur dot isi ke upar tikenge */}
      <div className="relative">
        {/* item ki photo */}
        <Image
          src={item.image}
          alt={item.name}
          width={300}
          height={200}
          className="h-36 w-full object-cover"
        />

        {/* rating box: photo ke upar-left kone mein */}
        <div className="absolute left-2 top-2 rounded-lg text-black bg-white px-2 py-1 text-xs font-bold">
          ★ {item.rating}
        </div>

        {/* veg/non-veg dabba: photo ke upar-right kone mein */}
        <div
          className={`absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded border-2 bg-white ${
            item.isVeg ? "border-green-600" : "border-red-600"
          }`}
        >
          {/* andar ka gol dot */}
          <div
            className={`h-2.5 w-2.5 rounded-full ${
              item.isVeg ? "bg-green-600" : "bg-red-600"
            }`}
          ></div>
        </div>
      </div>

      {/* neeche wala hissa: flex-1 se bacha hua saara space le leta hai */}
      <div className="flex flex-1 flex-col p-3">
        {/* item ka naam, bold */}
        <h3 className="font-bold text-black">{item.name}</h3>

        {/* chhota description, sirf 2 line dikhti hain */}
        <p className="mt-1 line-clamp-2 text-xs text-gray-600">
          {item.description}
        </p>

        {/* price aur time ki row, mb-3 se button se gap rehta hai */}
        <div className="mb-3 mt-3 flex items-center justify-between text-sm">
          {/* price, bold */}
          <span className="font-bold text-black">₹{item.price}</span>
          {/* banne ka time, grey rang */}
          <span className="text-gray-500">{item.prepTime} min</span>
        </div>

        {/* ORDER NOW button: mt-auto se sabse niche chala jata hai */}
        <button className="mt-auto w-full rounded-lg bg-orange-600 py-3 font-bold text-white">
          ORDER NOW
        </button>
      </div>
    </div>
  );
}