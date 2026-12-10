'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { isAxiosError } from 'axios';
import { ArrowLeft, Download, ExternalLink } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import StatusBadge from '@/components/StatusBadge';
import RequestTimeline from '@/components/RequestTimeline';
import UserAvatar from '@/components/UserAvatar';
import AssigneeSelect from '@/components/AssigneeSelect';
import { useRequest } from '@/hooks/useRequest';
import { useUsers } from '@/hooks/useUsers';
import { assignRequest } from '@/lib/api-client';
import { formatDate, requestTypeLabels } from '@/lib/utils';

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="min-w-0 text-right text-sm text-gray-800 dark:text-gray-200">{children}</dd>
    </div>
  );
}

export default function RequestDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: session } = useSession();
  const { request, isLoading, error, refetch } = useRequest(id);
  const { users, isLoading: isLoadingUsers } = useUsers();

  const [selectedAssignee, setSelectedAssignee] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);
  const [assignSuccess, setAssignSuccess] = useState<string | null>(null);

  useEffect(() => {
    setSelectedAssignee(request?.assigneeId ?? '');
  }, [request?.assigneeId]);

  const currentUserId = session?.user?.id;
  const canDelegate =
    !!request && !!currentUserId && (request.authorId === currentUserId || request.assigneeId === currentUserId);
  const hasChanges = !!request && selectedAssignee !== (request.assigneeId ?? '');

  const handleAssign = async () => {
    if (!request) return;
    setIsAssigning(true);
    setAssignError(null);
    setAssignSuccess(null);

    try {
      const updated = await assignRequest(request.id, selectedAssignee || null);
      setAssignSuccess(
        updated.assignee ? `Solicitação delegada para ${updated.assignee.name}.` : 'Delegação removida.',
      );
      await refetch();
    } catch (err) {
      const message = isAxiosError(err) ? err.response?.data?.error?.message : undefined;
      setAssignError(message || 'Erro ao delegar solicitação. Tente novamente.');
      console.error('Erro ao delegar request:', err);
    } finally {
      setIsAssigning(false);
    }
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto bg-gray-50 p-6 dark:bg-gray-900">
          <div className="mx-auto max-w-6xl">
            <Link
              href="/dashboard"
              className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar ao Dashboard
            </Link>

            {isLoading && !request ? (
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="h-64 animate-pulse rounded-md bg-white shadow-sm dark:bg-gray-800 lg:col-span-2" />
                <div className="h-64 animate-pulse rounded-md bg-white shadow-sm dark:bg-gray-800" />
              </div>
            ) : error ? (
              <div className="rounded-lg bg-red-50 p-6 text-center dark:bg-red-900/30">
                <p className="text-red-700 dark:text-red-400">{error}</p>
              </div>
            ) : request ? (
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                  <Card className="p-5">
                    <p className="font-mono text-xs text-gray-400">#{request.id.slice(-6).toUpperCase()}</p>
                    <h1 className="mt-1 text-xl font-semibold text-gray-900 dark:text-gray-100">{request.title}</h1>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <StatusBadge status={request.status} />
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {requestTypeLabels[request.type]}
                      </span>
                    </div>

                    <div className="mt-5">
                      <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Descrição
                      </h2>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">
                        {request.description}
                      </p>
                    </div>

                    {request.prUrl && (
                      <div className="mt-4">
                        <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                          Pull Request
                        </h2>
                        <a
                          href={request.prUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          {request.prUrl}
                        </a>
                      </div>
                    )}

                    {request.attachmentUrl && (
                      <div className="mt-4">
                        <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                          Arquivo Anexo
                        </h2>
                        <a
                          href={request.attachmentUrl}
                          download={request.attachmentName}
                          className="mt-1 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline"
                        >
                          <Download className="h-3 w-3" />
                          {request.attachmentName || 'Download'}
                        </a>
                      </div>
                    )}
                  </Card>

                  <Card className="p-5">
                    <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-300">
                      Timeline
                    </h2>
                    <RequestTimeline events={request.events} />
                  </Card>
                </div>

                <div className="space-y-6">
                  <Card className="p-5">
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-300">
                      Detalhes
                    </h2>
                    <dl className="mt-2 divide-y divide-gray-100 dark:divide-gray-700">
                      <DetailRow label="Status">
                        <StatusBadge status={request.status} />
                      </DetailRow>
                      <DetailRow label="Solicitante">
                        {request.author ? (
                          <UserAvatar name={request.author.name} id={request.author.id} size="xs" showName />
                        ) : (
                          '—'
                        )}
                      </DetailRow>
                      <DetailRow label="Responsável">
                        <span data-testid="current-assignee">
                          {request.assignee ? (
                            <UserAvatar name={request.assignee.name} id={request.assignee.id} size="xs" showName />
                          ) : (
                            <span className="italic text-gray-400">Não delegada</span>
                          )}
                        </span>
                      </DetailRow>
                      <DetailRow label="Criada em">{formatDate(request.createdAt)}</DetailRow>
                      <DetailRow label="Atualizada em">{formatDate(request.updatedAt)}</DetailRow>
                    </dl>
                  </Card>

                  <Card className="p-5">
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-300">
                      Delegação
                    </h2>
                    {canDelegate ? (
                      <div className="mt-3 space-y-3">
                        <AssigneeSelect
                          id="assignee"
                          users={users}
                          isLoading={isLoadingUsers}
                          value={selectedAssignee}
                          onChange={(e) => {
                            setSelectedAssignee(e.target.value);
                            setAssignSuccess(null);
                          }}
                        />
                        <Button
                          className="w-full"
                          size="sm"
                          onClick={handleAssign}
                          isLoading={isAssigning}
                          disabled={!hasChanges}
                        >
                          Delegar
                        </Button>
                        {assignSuccess && (
                          <p role="status" className="text-sm text-green-700 dark:text-green-400">
                            {assignSuccess}
                          </p>
                        )}
                        {assignError && (
                          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                            {assignError}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Apenas o solicitante ou o responsável atual podem delegar esta solicitação.
                      </p>
                    )}
                  </Card>
                </div>
              </div>
            ) : null}
          </div>
        </main>
      </div>
    </div>
  );
}
