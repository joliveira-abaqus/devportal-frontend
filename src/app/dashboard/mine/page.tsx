'use client';

import RequestListView from '@/components/RequestListView';

export default function MyRequestsPage() {
  return (
    <RequestListView
      title="Minhas solicitações"
      description="Solicitações abertas por você e quem é o responsável por cada uma"
      scope="author"
      emptyMessage="Você ainda não abriu nenhuma solicitação."
    />
  );
}
