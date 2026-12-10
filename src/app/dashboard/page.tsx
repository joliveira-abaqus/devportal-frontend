'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, Loader, PlusCircle, Share2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import RequestCard from '@/components/RequestCard';
import RequestTable from '@/components/RequestTable';
import RequestFilters, {
  applyRequestFilters,
  type RequestFilterValues,
} from '@/components/RequestFilters';
import { useRequests } from '@/hooks/useRequests';
import type { Request } from '@/types';

const ASSIGNED_PREVIEW_LIMIT = 6;

interface SummaryCardProps {
  label: string;
  value: number;
  icon: React.ElementType;
  accent: string;
  testId: string;
}

function SummaryCard({ label, value, icon: Icon, accent, testId }: SummaryCardProps) {
  return (
    <div
      className="flex items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800"
      data-testid={testId}
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {label}
        </p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-gray-900 dark:text-gray-100">
          {value}
        </p>
      </div>
      <span className={`flex h-9 w-9 items-center justify-center rounded ${accent}`}>
        <Icon className="h-4 w-4" />
      </span>
    </div>
  );
}

function SectionHeader({
  id,
  title,
  count,
  href,
}: {
  id: string;
  title: string;
  count: number;
  href: string;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2
        id={id}
        className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-300"
      >
        {title}
        <span className="rounded bg-gray-200 px-1.5 py-0.5 text-[11px] font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-300">
          {count}
        </span>
      </h2>
      <Link
        href={href}
        className="text-xs font-medium text-brand-700 hover:underline dark:text-brand-300"
      >
        Ver todas
      </Link>
    </div>
  );
}

export default function DashboardPage() {
  const [filters, setFilters] = useState<RequestFilterValues>({ status: '', type: '' });

  const assigned = useRequests({ assignee: 'me', limit: 100 });
  const mine = useRequests({ author: 'me', limit: 100 });

  const summary = useMemo(() => {
    const byId = new Map<string, Request>();
    [...mine.requests, ...assigned.requests].forEach((r) => byId.set(r.id, r));
    const all = Array.from(byId.values());
    return {
      pending: all.filter((r) => r.status === 'pending').length,
      inProgress: all.filter((r) => r.status === 'in_progress' || r.status === 'review').length,
      done: all.filter((r) => r.status === 'done').length,
      delegatedByMe: mine.requests.filter((r) => r.assigneeId && r.assigneeId !== r.authorId)
        .length,
    };
  }, [mine.requests, assigned.requests]);

  const isLoading = assigned.isLoading || mine.isLoading;
  const error = assigned.error || mine.error;
  const filteredMine = applyRequestFilters(mine.requests, filters);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Dashboard</h1>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            Visão geral das solicitações delegadas a você e abertas por você
          </p>
        </div>
        <Link href="/requests/new">
          <Button size="sm">
            <PlusCircle className="mr-2 h-4 w-4" />
            Nova Solicitação
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          label="Pendentes"
          value={summary.pending}
          icon={Clock}
          accent="bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
          testId="summary-pending"
        />
        <SummaryCard
          label="Em andamento"
          value={summary.inProgress}
          icon={Loader}
          accent="bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
          testId="summary-in-progress"
        />
        <SummaryCard
          label="Concluídas"
          value={summary.done}
          icon={CheckCircle2}
          accent="bg-green-50 text-green-700 dark:bg-green-900/40 dark:text-green-300"
          testId="summary-done"
        />
        <SummaryCard
          label="Delegadas por mim"
          value={summary.delegatedByMe}
          icon={Share2}
          accent="bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
          testId="summary-delegated-by-me"
        />
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
          {error}
        </div>
      )}

      <section aria-labelledby="assigned-heading" data-testid="section-assigned">
        <SectionHeader
          id="assigned-heading"
          title="Delegadas para mim"
          count={assigned.requests.length}
          href="/dashboard/assigned"
        />
        {isLoading ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 animate-pulse rounded-md bg-white dark:bg-gray-800" />
            ))}
          </div>
        ) : assigned.requests.length === 0 ? (
          <div className="rounded-md border border-dashed border-gray-300 bg-white px-4 py-6 text-center text-sm text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400">
            Nenhuma solicitação delegada para você.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {assigned.requests.slice(0, ASSIGNED_PREVIEW_LIMIT).map((request) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="mine-heading" data-testid="section-mine">
        <SectionHeader
          id="mine-heading"
          title="Minhas Solicitações"
          count={mine.requests.length}
          href="/dashboard/mine"
        />
        <div className="mb-3">
          <RequestFilters value={filters} onChange={setFilters} />
        </div>
        {isLoading ? (
          <div className="h-48 animate-pulse rounded-md bg-white dark:bg-gray-800" />
        ) : (
          <RequestTable
            requests={filteredMine}
            emptyMessage="Nenhuma solicitação encontrada."
            ariaLabel="Minhas solicitações"
          />
        )}
      </section>
    </div>
  );
}
