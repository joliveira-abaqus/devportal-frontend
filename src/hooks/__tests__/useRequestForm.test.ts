import { describe, expect, it } from 'vitest';
import { requestFormSchema } from '@/hooks/useRequestForm';

describe('requestFormSchema', () => {
  it('aceita payload válido de solicitação', () => {
    const parsed = requestFormSchema.safeParse({
      title: 'Implementar testes unitários',
      description: 'Adicionar suíte de testes unitários para hooks e componentes.',
      type: 'feature',
      assigneeId: 'user-2',
    });

    expect(parsed.success).toBe(true);
  });

  it('rejeita título curto, descrição curta e tipo inválido', () => {
    const parsed = requestFormSchema.safeParse({
      title: 'Oi',
      description: 'Curta',
      type: 'invalid_type',
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const fields = parsed.error.issues.map((issue) => issue.path[0]);
      expect(fields).toContain('title');
      expect(fields).toContain('description');
      expect(fields).toContain('type');
    }
  });
});
