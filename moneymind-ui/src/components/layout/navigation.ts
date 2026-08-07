import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Tag,
  PiggyBank,
  Target,
  TrendingUp,
  BarChart3,
  History,
  CalendarRange,
} from "lucide-react";

export const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/periods",
    label: "Periods",
    icon: CalendarRange,
  },
  {
    href: "/transactions",
    label: "Transactions",
    icon: ArrowLeftRight,
  },
  {
    href: "/banks",
    label: "Accounts",
    icon: Wallet,
  },
  {
    href: "/categories",
    label: "Categories",
    icon: Tag,
  },
  {
    href: "/budgets",
    label: "Budgets",
    icon: PiggyBank,
  },
  {
    href: "/goals",
    label: "Goals",
    icon: Target,
  },
  {
    href: "/investments",
    label: "Investments",
    icon: TrendingUp,
  },
  {
    href: "/analytics",
    label: "Analytics",
    icon: BarChart3,
  },
  {
    href: "/history",
    label: "History",
    icon: History,
  },
];
