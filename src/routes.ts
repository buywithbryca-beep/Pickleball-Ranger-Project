export const routes = [
  {
    path: "/connect",
    title: "Save Sam Wolves’ Contact | Public Contact Exchange",
    description:
      "Save Sam’s contact, exchange details, or visit his website. No login or app needed.",
  },
  {
    path: "/intelligence",
    title: "KDABRA Lite | Private Workspace Preview",
    description:
      "Sam’s future private workspace preview. Authentication is not connected.",
  },
  {
    path: "/",
    title: "Sam Wolves | Calgary Real Estate, Personally",
    description:
      "A personal approach to Calgary real estate. Buy, sell, and invest with a clear plan and a local perspective.",
  },
  {
    path: "/buy",
    title: "Buying a Home in Calgary | Sam Wolves",
    description:
      "Find a home that fits your life. Explore a considered approach to buying property in Calgary with Sam Wolves.",
  },
  {
    path: "/sell",
    title: "Sell Your Calgary Home | Sam Wolves",
    description:
      "Make your next move with a thoughtful selling strategy, considered presentation, and a clear plan.",
  },
  {
    path: "/invest",
    title: "Calgary Property Investing | Sam Wolves",
    description:
      "Explore Calgary real estate opportunities with a focus on your goals, the property fundamentals, and long-term potential.",
  },
  {
    path: "/resources",
    title: "Calgary Market & Local Resources | Sam Wolves",
    description:
      "Get to know Calgary through local stories, practical home buying resources, and a more personal perspective.",
  },
  {
    path: "/short-term-rentals",
    title: "Short-Term Rental Opportunities | Sam Wolves",
    description:
      "Start a conversation about short-term rental opportunities, property fit, and the questions to ask before investing.",
  },
  {
    path: "/about",
    title: "Meet Sam Wolves | Calgary Real Estate",
    description:
      "Meet Sam Wolves, your personal Calgary real estate connection. Local perspective. Real conversations. Your next chapter.",
  },
  {
    path: "/contact",
    title: "Save Sam Wolves’ Contact | Digital Contact Card",
    description:
      "Save Sam Wolves to your contacts. Call, text, exchange your details, or visit his Calgary real estate website.",
  },
  {
    path: "/card",
    title: "Sam Wolves | Digital Business Card",
    description:
      "Sam Wolves’ digital business card. Save his contact, share a QR code, or exchange your contact information.",
  },
  {
    path: "/workspace",
    title: "KDABRA Lite | Sam Wolves Workspace Preview",
    description: "Sam Wolves workspace preview.",
  },
  {
    path: "/workspace/walkthrough",
    title: "Property Walkthrough | Workspace Preview",
    description: "A local property walkthrough draft interface.",
  },
  {
    path: "/workspace/contacts",
    title: "Personal Contacts | Workspace Preview",
    description: "A personal contacts interface preview.",
  },
  {
    path: "/workspace/follow-ups",
    title: "Follow-Ups | Workspace Preview",
    description: "A follow-up management interface preview.",
  },
  ...["buy", "sell", "invest", "short-term-rentals"].map((key) => ({
    path: `/landing/${key}`,
    title: `${key === "short-term-rentals" ? "Rental Opportunities" : key === "buy" ? "Find Your Next Home" : key === "sell" ? "Plan Your Home Sale" : "Plan Your Investment"} | Sam Wolves`,
    description:
      "A personal real estate conversation starts here. Tell Sam what you have in mind for your next move.",
  })),
];
export const serviceCopy: Record<
  string,
  {
    label: string;
    title: string;
    description: string;
    steps: string[];
    cta: string;
  }
> = {
  buy: {
    label: "BUYING IN CALGARY",
    title: "A home for your\nnext chapter.",
    description:
      "The right home is about more than an address. Let’s find the place that feels right for your life, your priorities, and your future.",
    steps: [
      "Start with your priorities",
      "Explore the neighbourhoods",
      "Move forward with a clear plan",
    ],
    cta: "Talk about your next home",
  },
  sell: {
    label: "SELLING WITH INTENTION",
    title: "Your next move,\nthoughtfully made.",
    description:
      "A considered strategy. A home presented at its best. Personal guidance from our first conversation to the handover.",
    steps: [
      "Understand your home and goals",
      "Prepare a thoughtful presentation",
      "Navigate offers and your next move",
    ],
    cta: "Plan your home sale",
  },
  invest: {
    label: "INVESTING WITH PERSPECTIVE",
    title: "Look beyond\nthe front door.",
    description:
      "Great questions come before great investments. Explore property fit, carrying costs, and potential with your goals at the centre.",
    steps: [
      "Define your investment goals",
      "Evaluate property fundamentals",
      "Build a considered next step",
    ],
    cta: "Discuss an investment",
  },
  "short-term-rentals": {
    label: "SHORT-TERM RENTAL OPPORTUNITIES",
    title: "A different way\nto own opportunity.",
    description:
      "Explore what makes a property work for short stays—from its location and guest experience to local requirements and operating realities.",
    steps: [
      "Consider location and guest demand",
      "Review rules and operating costs",
      "Explore the right property fit",
    ],
    cta: "Explore rental opportunities",
  },
};
