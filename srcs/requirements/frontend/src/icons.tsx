import {
  Baby,
  Banknote,
  Beer,
  Bike,
  Book,
  Briefcase,
  Building2,
  Bus,
  Car,
  Coffee,
  CreditCard,
  Dog,
  Dumbbell,
  Film,
  Fuel,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  type LucideIcon,
  Music,
  Package,
  PiggyBank,
  Pill,
  Pizza,
  Plane,
  Receipt,
  Repeat,
  Scissors,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Tag,
  TrainFront,
  TrendingUp,
  Tv,
  Umbrella,
  Utensils,
  Wallet,
  Wifi,
  Wrench,
  Zap,
} from "lucide-react";

/** Icons a category can use, keyed by the name stored in the backend. */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  tag: Tag,
  home: Home,
  "shopping-cart": ShoppingCart,
  "shopping-bag": ShoppingBag,
  utensils: Utensils,
  pizza: Pizza,
  coffee: Coffee,
  beer: Beer,
  car: Car,
  fuel: Fuel,
  bus: Bus,
  train: TrainFront,
  bike: Bike,
  plane: Plane,
  zap: Zap,
  wifi: Wifi,
  smartphone: Smartphone,
  tv: Tv,
  repeat: Repeat,
  receipt: Receipt,
  film: Film,
  music: Music,
  gamepad: Gamepad2,
  book: Book,
  "graduation-cap": GraduationCap,
  "heart-pulse": HeartPulse,
  pill: Pill,
  dumbbell: Dumbbell,
  scissors: Scissors,
  shirt: Shirt,
  gift: Gift,
  baby: Baby,
  dog: Dog,
  wrench: Wrench,
  umbrella: Umbrella,
  building: Building2,
  package: Package,
  sparkles: Sparkles,
  briefcase: Briefcase,
  wallet: Wallet,
  banknote: Banknote,
  "credit-card": CreditCard,
  "piggy-bank": PiggyBank,
  landmark: Landmark,
  "trending-up": TrendingUp,
};

interface CategoryIconProps {
  icon: string;
  color: string;
  size?: number;
}

export function CategoryIcon({ icon, color, size = 40 }: CategoryIconProps) {
  const Icon = CATEGORY_ICONS[icon] || Tag;
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-full bg-(--cat) text-white shadow-[0_0_0_3px_color-mix(in_srgb,var(--cat)_28%,transparent)]"
      style={{ "--cat": color, width: size, height: size }}
    >
      <Icon size={Math.round(size * 0.5)} strokeWidth={2.2} />
    </span>
  );
}
