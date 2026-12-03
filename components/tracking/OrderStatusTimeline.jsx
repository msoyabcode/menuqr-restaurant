// order ke 4 steps, upar se neeche, ek jagah likhe hain
const TRACKING_STEPS = [
  {
    status: "placed",
    title: "Order placed",
    description: "Sent to the kitchen",
  },
  {
    status: "preparing",
    title: "Preparing",
    description: "Our chefs are cooking your order",
  },
  {
    status: "ready",
    title: "Ready",
    description: "Your food is ready to be served",
  },
  {
    status: "served",
    title: "Served",
    description: "Enjoy your meal",
  },
];

// order ka abhi ka status (jaise "preparing") OrderTracker se aata hai
export default function OrderStatusTimeline({ status }) {
  // abhi wala status list mein kis number par hai (placed = 0, preparing = 1...)
  const currentIndex = TRACKING_STEPS.findIndex((s) => s.status === status);

  return (
    // sab steps ek ke neeche ek
    <div className="flex flex-col">
      {TRACKING_STEPS.map((step, index) => {
        // ye aakhri step hai ya nahi, aakhri ke neeche line nahi chahiye
        const isLast = index === TRACKING_STEPS.length - 1;

        // done: ye step current se pehle hai, ya order served ho chuka aur ye aakhri step hai
        const isDone =
          index < currentIndex || (status === "served" && isLast);

        // current: abhi yahi step chal raha hai (done nahi)
        const isCurrent = index === currentIndex && !isDone;

        return (
          // ek step ki row: left mein dabba aur line, right mein text
          <div key={step.status} className="flex gap-4">
            {/* left hissa: gol dabba aur uske neeche jodne wali line */}
            <div className="flex flex-col items-center">
              {/* gol dabba: done hara, current orange aur ring, baaki grey */}
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                  isDone
                    ? "bg-green-600 text-white"
                    : isCurrent
                    ? "bg-orange-600 text-white ring-4 ring-orange-200"
                    : "bg-gray-200 text-gray-600"
                }`}
              >
                {/* done ho to tick, warna step ka number */}
                {isDone ? "✓" : index + 1}
              </div>

              {/* jodne wali line: aakhri step ke neeche nahi, done step ke neeche hari */}
              {!isLast && (
                <div
                  className={`my-1 h-8 w-1 rounded-full ${
                    isDone ? "bg-green-600" : "bg-gray-200"
                  }`}
                />
              )}
            </div>

            {/* right hissa: title aur description */}
            <div className="pt-1">
              {/* title: current ho to orange, done ho to dark, baaki grey */}
              <p
                className={`font-bold ${
                  isCurrent
                    ? "text-orange-600"
                    : isDone
                    ? "text-gray-900"
                    : "text-gray-500"
                }`}
              >
                {step.title}
              </p>
              {/* chhota description */}
              <p className="text-xs text-gray-500">{step.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}