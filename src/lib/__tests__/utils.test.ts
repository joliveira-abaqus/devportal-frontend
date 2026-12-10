import { describe, expect, it } from 'vitest';
import {
  cn,
  formatDate,
  getInitials,
  requestStatusLabels,
  requestTypeLabels,
} from '@/lib/utils';

describe('utils', () => {
  it('combina classes Tailwind resolvendo conflitos com cn', () => {
    expect(cn('px-2 py-1', 'px-4', false && 'hidden')).toBe('py-1 px-4');
  });

  it('extrai iniciais corretamente para nomes simples, compostos e vazios', () => {
    expect(getInitials('Ana Souza')).toBe('AS');
    expect(getInitials('João Pedro da Silva')).toBe('JS');
    expect(getInitials('Dev')).toBe('D');
    expect(getInitials('   ')).toBe('?');
    expect(getInitials(null)).toBe('?');
    expect(getInitials(undefined)).toBe('?');
  });

  it('formata data no padrão brasileiro dd/MM/yyyy HH:mm', () => {
    const formatted = formatDate(new Date(2026, 11, 10, 14, 30));
    expect(formatted).toBe('10/12/2026 14:30');
  });

  it('possui labels para todos os status e tipos esperados', () => {
    expect(requestStatusLabels).toEqual({
      pending: 'Pendente',
      in_progress: 'Em Progresso',
      review: 'Em Revisão',
      done: 'Concluído',
      failed: 'Falhou',
    });
    expect(requestTypeLabels).toEqual({
      bug_fix: 'Bug Fix',
      feature: 'Feature',
      migration: 'Migration',
    });
  });
});
