import { STATUS_CONFIG } from './statusConfig';

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || {
    label: status,
    containerClass: 'bg-surface-container text-on-surface',
    dotClass: 'bg-outline',
  };

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full whitespace-nowrap ${config.containerClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
      <span className="font-label text-label-md">{config.label}</span>
    </span>
  );
}
