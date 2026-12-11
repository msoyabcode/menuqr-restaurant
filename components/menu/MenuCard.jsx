// Next.js ka Image component, photo ko optimize karke dikhata hai
import Image from "next/image";

// item, uski cart qty, aur add/remove functions MenuWithFilter se aate hain
export default function MenuCard({ item, qty, onAdd, onRemove }) {
  return (
    // card ka dabba: white, gol corners, shadow, andar ki cheezein upar se neeche
    <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow">
      {/* photo wala hissa, relative isliye ki rating aur dot isi ke upar tikenge */}
      <div className="relative">
        {/* item ki photo */}
        {/* <Image
          src={item.image}
          alt={item.name}
          width={300}
          height={200}
          className="h-36 w-full object-cover"
        /> */}

                {/* photo ho to dikhao, na ho to grey dabba (naye item mein abhi photo nahi hoti) */}
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            width={300}
            height={200}
            className="h-36 w-full object-cover"
            unoptimized={item.image.startsWith("/api/")}
          />
        ) : (
          <div className="flex h-36 w-full items-center justify-center bg-gray-200 text-sm text-gray-500">
            No photo
          </div>
        )}

        {/* rating box: photo ke upar-left kone mein */}
        <div className="absolute left-2 top-2 rounded-lg bg-white px-2 py-1 text-xs font-bold text-black">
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

      {/* neeche wala hissa: bacha hua saara space leta hai */}
      <div className="flex flex-1 flex-col p-3">
        {/* item ka naam */}
        <h3 className="font-bold text-black">{item.name}</h3>

        {/* chhota description, sirf 2 line */}
        <p className="mt-1 line-clamp-2 text-xs text-gray-600">
          {item.description}
        </p>

        {/* price aur prep time ki row */}
        <div className="mb-3 mt-3 flex items-center justify-between text-sm">
          <span className="font-bold text-black">₹{item.price}</span>
          <span className="text-gray-500">{item.prepTime} min</span>
        </div>

        {/* qty 0 hai to ORDER NOW button, warna stepper */}
        {qty === 0 ? (
          // pehli baar add karne ka button
          <button
            onClick={onAdd}
            className="mt-auto w-full rounded-lg bg-orange-600 py-3 font-bold text-white"
          >
            ORDER NOW
          </button>
        ) : (
          // stepper: [-] qty [+]
          <div className="mt-auto flex w-full items-center justify-between rounded-lg border-2 border-orange-600 text-orange-600">
            {/* minus: qty 1 kam */}
            <button onClick={onRemove} className="px-4 py-2 text-xl font-bold">
              −
            </button>
            {/* abhi ki qty */}
            <span className="font-bold">{qty}</span>
            {/* plus: qty 1 zyada */}
            <button onClick={onAdd} className="px-4 py-2 text-xl font-bold">
              +
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
