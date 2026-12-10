import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import StatusBadge from '@/components/StatusBadge';
import type { RequestStatus } from '@/types';

describe('StatusBadge', () => {
  const cases: Array<[RequestStatus, string]> = [
    ['pending', 'Pendente'],
    ['in_progress', 'Em Progresso'],
    ['review', 'Em Revisão'],
    ['done', 'Concluído'],
    ['failed', 'Falhou'],
  ];

  it.each(cases)('renderiza o rótulo correto para o status %s', (status, label) => {
    render(<StatusBadge status={status} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});
