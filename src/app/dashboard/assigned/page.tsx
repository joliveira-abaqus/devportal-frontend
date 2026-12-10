'use client';

import RequestListView from '@/components/RequestListView';

export default function AssignedToMePage() {
  return (
    <RequestListView
      title="Delegadas para mim"
      description="Solicitações sob sua responsabilidade"
      scope="assignee"
      emptyMessage="Nenhuma solicitação delegada para você."
    />
  );
}
