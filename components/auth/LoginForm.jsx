"use client";

// state yaad rakhne ke liye
import { useState } from "react";
// login ke baad doosre page par bhejne ke liye
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();

  // jo email aur password type kiya
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // galat hone par message
  const [loginError, setLoginError] = useState("");
  // bhejte waqt true, taaki button dobara na dab sake
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // form submit hone par ye chalega
  const handleLogin = async (event) => {
    // page reload hone se roko
    event.preventDefault();

    // pehle se bhej rahe hain to ruko
    if (isLoggingIn) return;

    setIsLoggingIn(true);
    setLoginError("");

    try {
      // server ko email aur password bhejo
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      // server ka jawab padho
      const data = await res.json();

      // galat hua to message dikhao aur ruk jao
      if (!res.ok) {
        setLoginError(data.error || "Could not log in");
        return;
      }

      // sahi hua: kitchen page par bhejo, refresh se server naye cookie ke saath page banaye
      router.push(`/r/${data.restaurantSlug}/kitchen`);
      router.refresh();
    } catch (error) {
      // internet ya server band
      setLoginError("Network problem, please try again");
    } finally {
      // button wapas chalu
      setIsLoggingIn(false);
    }
  };

  return (
    // white card, mobile par poori width, bade screen par chhota
    <form
      onSubmit={handleLogin}
      className="w-full max-w-sm rounded-2xl bg-white p-6 shadow"
    >
      {/* title aur chhota hint */}
      <h1 className="text-2xl font-extrabold text-orange-600">MenuQR</h1>
      <p className="mb-5 mt-1 text-sm text-gray-500">Owner login</p>

      {/* email */}
      <label className="block text-sm font-semibold text-gray-700" htmlFor="email">
        Email
      </label>
      <input
        id="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="mb-4 mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-orange-600"
      />

      {/* password */}
      <label className="block text-sm font-semibold text-gray-700" htmlFor="password">
        Password
      </label>
      <input
        id="password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-orange-600"
      />

      {/* galat hone par laal message */}
      {loginError && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {loginError}
        </p>
      )}

      {/* login button, bhejte waqt band aur text badal jata hai */}
      <button
        type="submit"
        disabled={isLoggingIn}
        className="mt-5 h-12 w-full rounded-xl bg-orange-600 font-bold text-white disabled:opacity-60"
      >
        {isLoggingIn ? "Logging in..." : "Login"}
      </button>
    </form>
  );
}