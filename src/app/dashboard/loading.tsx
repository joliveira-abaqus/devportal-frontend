import LoadingState from '@/components/ui/LoadingState';

export default function DashboardLoading(): React.ReactElement {
  return <LoadingState variant="dashboard" label="Carregando dashboard..." />;
}
