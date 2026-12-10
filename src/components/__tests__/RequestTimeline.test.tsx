import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import RequestTimeline from '@/components/RequestTimeline';
import { buildRequestEvent } from '@/test/fixtures';

describe('RequestTimeline', () => {
  it('exibe estado vazio quando não há eventos', () => {
    render(<RequestTimeline events={[]} />);
    expect(screen.getByText('Nenhum evento registrado ainda.')).toBeInTheDocument();
  });

  it('renderiza eventos de status, delegação com avatar e link de PR', () => {
    const events = [
      buildRequestEvent({
        id: 'e1',
        eventType: 'status_change',
        payload: { from: null, to: 'pending' },
      }),
      buildRequestEvent({
        id: 'e2',
        eventType: 'assigned',
        payload: {
          from: null,
          to: { id: 'u2', name: 'Ana Souza' },
          by: { id: 'u1', name: 'Dev User' },
        },
      }),
      buildRequestEvent({
        id: 'e3',
        eventType: 'pr_linked',
        payload: { prUrl: 'https://github.com/joliveira-abaqus/devportal-frontend/pull/38' },
      }),
    ];

    render(<RequestTimeline events={events} />);

    expect(screen.getByText('Solicitação criada como Pendente')).toBeInTheDocument();
    expect(screen.getByText('Dev User delegou para Ana Souza')).toBeInTheDocument();
    expect(screen.getByText('Ana Souza')).toBeInTheDocument();

    const prLink = screen.getByRole('link', { name: /Ver Pull Request/i });
    expect(prLink).toHaveAttribute(
      'href',
      'https://github.com/joliveira-abaqus/devportal-frontend/pull/38',
    );
  });
});
