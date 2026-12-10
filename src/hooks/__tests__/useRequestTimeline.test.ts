import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { describeRequestEvent, useRequestTimeline } from '@/hooks/useRequestTimeline';
import { buildRequestEvent } from '@/test/fixtures';

describe('useRequestTimeline', () => {
  describe('describeRequestEvent', () => {
    it('descreve criação e transição de status', () => {
      const created = buildRequestEvent({
        eventType: 'status_change',
        payload: { from: null, to: 'pending' },
      });
      const moved = buildRequestEvent({
        eventType: 'status_change',
        payload: { from: 'pending', to: 'in_progress' },
      });

      expect(describeRequestEvent(created)).toBe('Solicitação criada como Pendente');
      expect(describeRequestEvent(moved)).toBe('Status alterado de Pendente para Em Progresso');
    });

    it('descreve delegação inicial, redelegação e remoção de delegação', () => {
      const delegated = buildRequestEvent({
        eventType: 'assigned',
        payload: {
          from: null,
          to: { id: 'u2', name: 'Ana Souza' },
          by: { id: 'u1', name: 'Dev User' },
        },
      });
      const redelegated = buildRequestEvent({
        eventType: 'assigned',
        payload: {
          from: { id: 'u2', name: 'Ana Souza' },
          to: { id: 'u3', name: 'Carlos Lima' },
          by: { id: 'u1', name: 'Dev User' },
        },
      });
      const unassigned = buildRequestEvent({
        eventType: 'assigned',
        payload: {
          from: { id: 'u3', name: 'Carlos Lima' },
          to: null,
          by: { id: 'u1', name: 'Dev User' },
        },
      });

      expect(describeRequestEvent(delegated)).toBe('Dev User delegou para Ana Souza');
      expect(describeRequestEvent(redelegated)).toBe(
        'Dev User redelegou de Ana Souza para Carlos Lima',
      );
      expect(describeRequestEvent(unassigned)).toBe('Dev User removeu a delegação de Carlos Lima');
    });

    it('descreve eventos de PR, comentário e anexo', () => {
      expect(
        describeRequestEvent(
          buildRequestEvent({ eventType: 'pr_linked', payload: { prUrl: 'https://github.com/org/repo/pull/1' } }),
        ),
      ).toBe('Pull request vinculado');
      expect(describeRequestEvent(buildRequestEvent({ eventType: 'comment', payload: null }))).toBe(
        'Comentário adicionado',
      );
      expect(
        describeRequestEvent(buildRequestEvent({ eventType: 'file_attached', payload: null })),
      ).toBe('Arquivo anexado');
    });
  });

  it('retorna lista vazia quando não há eventos', () => {
    const { result } = renderHook(() => useRequestTimeline(undefined));
    expect(result.current.isEmpty).toBe(true);
    expect(result.current.items).toEqual([]);
  });

  it('normaliza prUrl e assignedTo nos itens da timeline', () => {
    const events = [
      buildRequestEvent({
        id: 'e1',
        eventType: 'pr_linked',
        payload: { prUrl: 'https://github.com/joliveira-abaqus/devportal-api/pull/14' },
      }),
      buildRequestEvent({
        id: 'e2',
        eventType: 'assigned',
        payload: {
          from: null,
          to: { id: 'u2', name: 'Maria' },
          by: { id: 'u1', name: 'João' },
        },
      }),
    ];

    const { result } = renderHook(() => useRequestTimeline(events));

    expect(result.current.isEmpty).toBe(false);
    expect(result.current.items[0]?.prUrl).toBe(
      'https://github.com/joliveira-abaqus/devportal-api/pull/14',
    );
    expect(result.current.items[1]?.assignedTo).toEqual({ id: 'u2', name: 'Maria' });
  });
});
