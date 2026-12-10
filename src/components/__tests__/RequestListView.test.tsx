import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api-client';
import { ERROR_CODES } from '@/types';
import { buildRequest } from '@/test/fixtures';

const listMock = vi.fn();

vi.mock('@/lib/api-client', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api-client')>('@/lib/api-client');
  return {
    ...actual,
    api: {
      ...actual.api,
      requests: {
        ...actual.api.requests,
        list: (...args: unknown[]) => listMock(...args),
      },
    },
  };
});

import RequestListView from '@/components/RequestListView';

describe('RequestListView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza solicitações carregadas e aplica filtro por status', async () => {
    const user = userEvent.setup();
    listMock.mockResolvedValueOnce({
      data: [
        buildRequest({ id: '1', title: 'Ajustar login', status: 'pending', type: 'bug_fix' }),
        buildRequest({ id: '2', title: 'Criar exportação', status: 'done', type: 'feature' }),
      ],
      nextCursor: null,
    });

    render(
      <RequestListView
        title="Minhas solicitações"
        description="Acompanhe seus tickets"
        scope="author"
        emptyMessage="Nenhuma solicitação encontrada."
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Ajustar login')).toBeInTheDocument();
    });
    expect(screen.getByText('Criar exportação')).toBeInTheDocument();
    expect(screen.getByText('2 de 2 solicitações')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Filtrar por status'), 'done');

    expect(screen.queryByText('Ajustar login')).not.toBeInTheDocument();
    expect(screen.getByText('Criar exportação')).toBeInTheDocument();
    expect(screen.getByText('1 de 2 solicitações')).toBeInTheDocument();
  });

  it('exibe alerta de erro e permite tentar novamente', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();

    listMock
      .mockRejectedValueOnce(new ApiError('API indisponível', 503, ERROR_CODES.INTERNAL_ERROR))
      .mockResolvedValueOnce({ data: [], nextCursor: null });

    render(
      <RequestListView
        title="Delegadas para mim"
        description="Tickets sob sua responsabilidade"
        scope="assignee"
        emptyMessage="Nenhuma solicitação delegada."
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('API indisponível')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Tentar novamente/i }));

    await waitFor(() => {
      expect(screen.getByText('Nenhuma solicitação delegada.')).toBeInTheDocument();
    });
    expect(listMock).toHaveBeenCalledTimes(2);
    consoleSpy.mockRestore();
  });
});
