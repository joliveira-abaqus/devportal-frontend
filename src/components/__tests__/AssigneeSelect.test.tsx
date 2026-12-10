import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AssigneeSelect from '@/components/AssigneeSelect';
import { buildUser } from '@/test/fixtures';

describe('AssigneeSelect', () => {
  const users = [
    buildUser({ id: 'u1', name: 'Ana Souza', email: 'ana@devportal.local' }),
    buildUser({ id: 'u2', name: 'Carlos Lima', email: 'carlos@devportal.local' }),
  ];

  it('lista usuários da organização e emite alteração ao selecionar', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<AssigneeSelect id="assignee" users={users} value="" onChange={onChange} />);

    const select = screen.getByLabelText('Delegar para');
    expect(screen.getByRole('option', { name: 'Sem responsável' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Ana Souza (ana@devportal.local)' })).toBeInTheDocument();

    await user.selectOptions(select, 'u2');
    expect(onChange).toHaveBeenCalled();
  });

  it('desabilita o campo enquanto está carregando', () => {
    render(<AssigneeSelect id="assignee" users={[]} isLoading />);

    const select = screen.getByLabelText('Delegar para');
    expect(select).toBeDisabled();
    expect(screen.getByRole('option', { name: 'Carregando usuários...' })).toBeInTheDocument();
  });
});
