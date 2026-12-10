import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ErrorAlert from '@/components/ui/ErrorAlert';

describe('ErrorAlert', () => {
  it('renderiza variante inline com título, mensagem e ação de retry', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(<ErrorAlert title="Falha na rede" message="Não foi possível carregar." onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Falha na rede')).toBeInTheDocument();
    expect(screen.getByText('Não foi possível carregar.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Tentar novamente/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renderiza variante card sem botão quando onRetry não é informado', () => {
    render(<ErrorAlert variant="card" title="Erro crítico" message="Serviço indisponível." />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Erro crítico')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
