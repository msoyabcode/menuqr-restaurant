// login ka form
import LoginForm from "@/components/auth/LoginForm";

// browser tab ka title
export const metadata = {
  title: "Owner login",
};

// /login page: grey background par beech mein form ka card
export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <LoginForm />
    </main>
  );
}