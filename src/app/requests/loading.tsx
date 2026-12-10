import LoadingState from '@/components/ui/LoadingState';

export default function RequestsLoading(): React.ReactElement {
  return (
    <div className="min-h-screen bg-gray-50 p-6 dark:bg-gray-900">
      <div className="mx-auto max-w-6xl">
        <LoadingState variant="detail" label="Carregando solicitação..." />
      </div>
    </div>
  );
}
