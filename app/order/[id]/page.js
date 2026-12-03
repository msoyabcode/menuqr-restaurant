// order ka status dikhane wala component
import OrderTracker from "@/components/tracking/OrderTracker";

// browser tab ka title
export const metadata = {
  title: "Track your order",
};

// ye server component hai, order ki _id URL se aati hai
export default async function OrderTrackingPage({ params }) {
  // naye Next.js mein params ek Promise hai, isliye await
  const { id } = await params;

  // tracker ko order ki id do, data wo khud API se laayega
  return <OrderTracker orderId={id} />;
}