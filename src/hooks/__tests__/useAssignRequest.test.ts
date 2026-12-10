import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api-client';
import { ERROR_CODES } from '@/types';
import { buildRequest, buildUser } from '@/test/fixtures';

const assignMock = vi.fn();

vi.mock('@/lib/api-client', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api-client')>('@/lib/api-client');
  return {
    ...actual,
    api: {
      ...actual.api,
      requests: {
        ...actual.api.requests,
        assign: (...args: unknown[]) => assignMock(...args),
      },
    },
  };
});

import { useAssignRequest } from '@/hooks/useAssignRequest';

describe('useAssignRequest', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('permite delegar somente para autor ou responsável atual', () => {
    const request = buildRequest({ authorId: 'u1', assigneeId: 'u2' });

    const authorHook = renderHook(() =>
      useAssignRequest({ request, currentUserId: 'u1' }),
    );
    expect(authorHook.result.current.canDelegate).toBe(true);

    const assigneeHook = renderHook(() =>
      useAssignRequest({ request, currentUserId: 'u2' }),
    );
    expect(assigneeHook.result.current.canDelegate).toBe(true);

    const otherHook = renderHook(() =>
      useAssignRequest({ request, currentUserId: 'u3' }),
    );
    expect(otherHook.result.current.canDelegate).toBe(false);
  });

  it('delega solicitação, exibe mensagem de sucesso e executa onAssigned', async () => {
    const targetUser = buildUser({ id: 'u2', name: 'Ana Souza', email: 'ana@devportal.local' });
    const request = buildRequest({ id: 'req-1', authorId: 'u1', assigneeId: null });
    const onAssigned = vi.fn();

    assignMock.mockResolvedValueOnce({
      ...request,
      assigneeId: targetUser.id,
      assignee: targetUser,
    });

    const { result } = renderHook(() =>
      useAssignRequest({ request, currentUserId: 'u1', onAssigned }),
    );

    expect(result.current.hasChanges).toBe(false);

    act(() => {
      result.current.setSelectedAssignee(targetUser.id);
    });
    expect(result.current.hasChanges).toBe(true);

    let ok = false;
    await act(async () => {
      ok = await result.current.assign();
    });

    expect(ok).toBe(true);
    expect(assignMock).toHaveBeenCalledWith('req-1', 'u2');
    expect(result.current.successMessage).toBe('Solicitação delegada para Ana Souza.');
    expect(onAssigned).toHaveBeenCalledTimes(1);
  });

  it('trata erro da API ao delegar', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const request = buildRequest({ id: 'req-1', authorId: 'u1', assigneeId: null });
    assignMock.mockRejectedValueOnce(new ApiError('Sem permissão', 403, ERROR_CODES.FORBIDDEN));

    const { result } = renderHook(() =>
      useAssignRequest({ request, currentUserId: 'u1' }),
    );

    act(() => {
      result.current.setSelectedAssignee('u2');
    });

    let ok = true;
    await act(async () => {
      ok = await result.current.assign();
    });

    expect(ok).toBe(false);
    expect(result.current.error).toBe('Sem permissão');
    consoleSpy.mockRestore();
  });
});
