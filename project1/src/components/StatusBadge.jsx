import { CheckCircle, Clock, AlertCircle, ShieldCheck, Loader2 } from 'lucide-react'

const statusConfig = {
  pending: {
    label: 'Pending',
    classes: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    icon: <Clock size={14} />
  },
  accepted: {
    label: 'Accepted',
    classes: 'bg-green-50 text-green-700 border-green-200',
    icon: <CheckCircle size={14} />
  },
  completed: {
    label: 'Completed',
    classes: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: <ShieldCheck size={14} />
  },
  rejected: {
    label: 'Rejected',
    classes: 'bg-red-50 text-red-700 border-red-200',
    icon: <AlertCircle size={14} />
  },
  'in-progress': {
    label: 'In progress',
    classes: 'bg-violet-50 text-violet-700 border-violet-200',
    icon: <Loader2 size={14} />
  }
}

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || {
    label: status?.charAt(0).toUpperCase() + status?.slice(1) || 'Unknown',
    classes: 'bg-slate-50 text-slate-700 border-slate-200',
    icon: <Clock size={14} />
  }

  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${config.classes}`}>
      {config.icon}
      {config.label}
    </span>
  )
}
