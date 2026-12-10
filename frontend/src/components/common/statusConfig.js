export const STATUS_CONFIG = {
  a_prendre_en_charge: {
    label: 'À prendre en charge',
    containerClass: 'bg-warning-container text-on-warning-container',
    dotClass: 'bg-warning',
  },
  affectee: {
    label: 'Affectée',
    containerClass: 'bg-secondary-container text-on-secondary-container',
    dotClass: 'bg-secondary',
  },
  en_cours: {
    label: 'En cours',
    containerClass: 'bg-progress-container text-on-progress-container',
    dotClass: 'bg-progress',
  },
  terminee: {
    label: 'Terminée',
    containerClass: 'bg-success-container text-on-success-container',
    dotClass: 'bg-success',
  },
};

export function getStatusLabel(status) {
  return STATUS_CONFIG[status]?.label || status;
}
