import {
  ShieldCheck,
  RefreshCcw,
  FileText,
  PackageCheck,
  Clock,
  BadgeCheck,
  Sparkles,
} from 'lucide-react'

const MAP = {
  warranty: ShieldCheck,
  subscription: RefreshCcw,
  contract: FileText,
  return: PackageCheck,
  trial: Clock,
  insurance: BadgeCheck,
  other: Sparkles,
}

export default function CategoryIcon({ category, className = '' }) {
  const Icon = MAP[category] ?? Sparkles
  return <Icon className={className} aria-hidden />
}
