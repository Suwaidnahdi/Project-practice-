import {
  Calendar,
  CalendarDays,
  Plus,
  Search,
  Bell,
  Sparkles,
  Settings,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Trash2,
  Video,
  Clock,
  MapPin,
  Users,
  Upload,
  UploadCloud,
  FileText,
  ArrowLeft,
  AlertTriangle,
  Frown,
  ThumbsUp,
  ThumbsDown,
  TrendingUp,
  Loader2,
  Lock,
  ExternalLink,
  MessageCircle,
  Send,
  type LucideProps,
} from 'lucide-react'

export const icons = {
  calendar:          Calendar,
  'calendar-days':   CalendarDays,
  plus:              Plus,
  search:            Search,
  bell:              Bell,
  sparkles:          Sparkles,
  settings:          Settings,
  'chevron-left':    ChevronLeft,
  'chevron-right':   ChevronRight,
  check:             Check,
  x:                 X,
  'trash-2':         Trash2,
  video:             Video,
  clock:             Clock,
  'map-pin':         MapPin,
  users:             Users,
  upload:            Upload,
  'upload-cloud':    UploadCloud,
  'file-text':       FileText,
  'arrow-left':      ArrowLeft,
  'alert-triangle':  AlertTriangle,
  frown:             Frown,
  'thumbs-up':       ThumbsUp,
  'thumbs-down':     ThumbsDown,
  'trending-up':     TrendingUp,
  'loader-2':        Loader2,
  lock:              Lock,
  'external-link':   ExternalLink,
  'message-circle':  MessageCircle,
  send:              Send,
} as const

export type IconName = keyof typeof icons

interface IconProps extends Omit<LucideProps, 'ref'> {
  name: IconName
  size?: number
}

export default function Icon({ name, size = 18, ...props }: IconProps) {
  const LucideIcon = icons[name]
  return <LucideIcon size={size} {...props} />
}
