'use client';

import { Filter } from 'lucide-react';
import Select from '@/components/ui/Select';
import {
  applyRequestFilters,
  type RequestFilterValues,
} from '@/hooks/useRequestFilters';
import type { RequestStatus, RequestType } from '@/types';

export { applyRequestFilters, type RequestFilterValues };

export interface RequestFiltersProps {
  value: RequestFilterValues;
  onChange: (value: RequestFilterValues) => void;
}

export default function RequestFilters({
  value,
  onChange,
}: RequestFiltersProps): React.ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Filter className="h-4 w-4 text-gray-400" aria-hidden="true" />
      <div className="w-44">
        <Select
          id="status-filter"
          aria-label="Filtrar por status"
          options={[
            { value: '', label: 'Todos os status' },
            { value: 'pending', label: 'Pendente' },
            { value: 'in_progress', label: 'Em Progresso' },
            { value: 'review', label: 'Em Revisão' },
            { value: 'done', label: 'Concluído' },
            { value: 'failed', label: 'Falhou' },
          ]}
          value={value.status}
          onChange={(e) => onChange({ ...value, status: e.target.value as RequestStatus | '' })}
          className="py-1.5 text-sm"
        />
      </div>
      <div className="w-40">
        <Select
          id="type-filter"
          aria-label="Filtrar por tipo"
          options={[
            { value: '', label: 'Todos os tipos' },
            { value: 'bug_fix', label: 'Bug Fix' },
            { value: 'feature', label: 'Feature' },
            { value: 'migration', label: 'Migration' },
          ]}
          value={value.type}
          onChange={(e) => onChange({ ...value, type: e.target.value as RequestType | '' })}
          className="py-1.5 text-sm"
        />
      </div>
    </div>
  );
}
