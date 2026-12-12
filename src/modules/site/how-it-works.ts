import {
  CalendarCheck,
  MessageCircle,
  Search,
  type LucideIcon,
} from "lucide-react";

export interface HowItWorksStep {
  icon: LucideIcon;
  title: string;
  description: string;
}

/**
 * Public "How it works" content, shared by the home page section and the
 * dedicated page. Keep the copy grounded in what the site actually does.
 */
export const howItWorksSteps: HowItWorksStep[] = [
  {
    icon: Search,
    title: "Browse properties",
    description:
      "Use the catalogue filters to shortlist homes by transaction type, locality, configuration, budget, and facing.",
  },
  {
    icon: MessageCircle,
    title: "Contact Chennai Real Estates",
    description:
      "Ask about a property by phone, WhatsApp where configured, or through the enquiry form. Get direct answers, not a call centre.",
  },
  {
    icon: CalendarCheck,
    title: "Arrange a property visit",
    description:
      "Pick the listings worth seeing and coordinate a site visit with the broker around your availability.",
  },
];

export const howItWorksIntro =
  "The catalogue is the starting point. The broker helps with the part that listings cannot answer: whether the property, street, and access actually suit you.";
