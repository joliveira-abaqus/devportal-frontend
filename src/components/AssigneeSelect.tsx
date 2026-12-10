'use client';

import { forwardRef } from 'react';
import Select from '@/components/ui/Select';
import type { UserSummary } from '@/types';

interface AssigneeSelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  users: UserSummary[];
  label?: string;
  error?: string;
  isLoading?: boolean;
  emptyLabel?: string;
}

/** Dropdown "Delegar para" populado com os usuários da organização */
const AssigneeSelect = forwardRef<HTMLSelectElement, AssigneeSelectProps>(
  (
    { users, label = 'Delegar para', isLoading, emptyLabel = 'Sem responsável', disabled, ...props },
    ref,
  ) => {
    const options = [
      { value: '', label: isLoading ? 'Carregando usuários...' : emptyLabel },
      ...users.map((user) => ({ value: user.id, label: `${user.name} (${user.email})` })),
    ];

    return (
      <Select
        ref={ref}
        label={label}
        options={options}
        disabled={disabled || isLoading}
        {...props}
      />
    );
  },
);

AssigneeSelect.displayName = 'AssigneeSelect';

export default AssigneeSelect;
