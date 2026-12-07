export const routes = [
  {
    path: "/design/typography",
    title: "Website Typography Directions | Sam Wolves",
    description:
      "Four architectural typography directions for Sam Wolves’ public website. Design review only.",
  },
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
    title: "Sam Wolves | Calgary Real Estate — Buy, Sell, Invest",
    description:
      "Calgary real estate with Sam Wolves. Discuss buying, selling, investing, short-term rentals, neighbourhoods and your next property.",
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
      "Meet Sam Wolves, Calgary REALTOR®. Contact Sam to discuss a property search, home sale or investment.",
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
    title: "Buying a home\nin Calgary.",
    description:
      "Compare neighbourhoods, property types and your budget. Work with Sam on the search, viewings, offers and the steps to closing.",
    steps: [
      "Start with your priorities",
      "Explore the neighbourhoods",
      "Move forward with a clear plan",
    ],
    cta: "Talk about your next home",
  },
  sell: {
    label: "SELLING IN CALGARY",
    title: "Selling your\nCalgary property.",
    description:
      "Discuss pricing, preparation and presentation, then plan the marketing, offers and timing of your sale.",
    steps: [
      "Understand your home and goals",
      "Prepare a thoughtful presentation",
      "Navigate offers and your next move",
    ],
    cta: "Plan your home sale",
  },
  invest: {
    label: "INVESTING IN CALGARY",
    title: "Property investment\nin Calgary.",
    description:
      "Review property fit, purchase and carrying costs, rental assumptions and your ownership goals before making a decision.",
    steps: [
      "Define your investment goals",
      "Evaluate property fundamentals",
      "Build a considered next step",
    ],
    cta: "Discuss an investment",
  },
  "short-term-rentals": {
    label: "SHORT-TERM RENTAL OPPORTUNITIES",
    title: "Short-term rental\nproperties.",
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
