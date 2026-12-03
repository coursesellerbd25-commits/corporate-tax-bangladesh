
import {
  Building2,
  Calculator,
  FileBadge,
  Globe2,
  Percent,
  Receipt,
  Scale,
  ShieldCheck,
} from "lucide-react";

const map: Record<string, React.ElementType> = {
  // Current Supabase icon values
  Calculator: Calculator,
  ReceiptText: Receipt,
  Building2: Building2,
  ChartNoAxesCombined: Calculator,
  Copyright: ShieldCheck,
  Globe: Globe2,
  ClipboardCheck: FileBadge,
  Scale: Scale,

  // Older lowercase values
  receipt: Receipt,
  percent: Percent,
  building: Building2,
  calculator: Calculator,
  shield: ShieldCheck,
  globe: Globe2,
  file: FileBadge,
  scale: Scale,
};

export function CategoryIcon({
  icon,
  className,
}: {
  icon: string;
  className?: string;
}) {
  const Icon = map[icon] ?? Receipt;

  return <Icon className={className} aria-hidden />;
}
