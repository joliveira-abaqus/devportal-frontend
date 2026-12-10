import Badge, { type BadgeVariant } from '@/components/ui/Badge';
import type { RequestStatus } from '@/types';
import { requestStatusLabels } from '@/lib/utils';

export interface StatusBadgeProps {
  status: RequestStatus;
}

const statusVariants: Record<RequestStatus, BadgeVariant> = {
  pending: 'default',
  in_progress: 'info',
  review: 'warning',
  done: 'success',
  failed: 'error',
};

export default function StatusBadge({ status }: StatusBadgeProps): React.ReactElement {
  return (
    <Badge variant={statusVariants[status] ?? 'default'}>
      {requestStatusLabels[status] ?? status}
    </Badge>
  );
}
