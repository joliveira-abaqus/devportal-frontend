'use client';

import Button from '@/components/ui/Button';
import ErrorAlert from '@/components/ui/ErrorAlert';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import AssigneeSelect from '@/components/AssigneeSelect';
import { useRequestForm } from '@/hooks/useRequestForm';

export default function RequestForm(): React.ReactElement {
  const {
    register,
    errors,
    onSubmit,
    onCancel,
    isSubmitting,
    submitError,
    users,
    isLoadingUsers,
    usersError,
  } = useRequestForm();

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {submitError && <ErrorAlert message={submitError} />}

      <Input
        id="title"
        label="Título"
        placeholder="Descreva brevemente a solicitação"
        error={errors.title?.message}
        {...register('title')}
      />

      <div className="w-full">
        <label
          htmlFor="description"
          className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Descrição
        </label>
        <textarea
          id="description"
          rows={5}
          placeholder="Descreva em detalhes o que precisa ser feito"
          className="block w-full rounded-md border-gray-300 shadow-sm transition-colors focus:border-brand-500 focus:ring-brand-500 sm:text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder-gray-400"
          {...register('description')}
        />
        {errors.description?.message && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {errors.description.message}
          </p>
        )}
      </div>

      <Select
        id="type"
        label="Tipo"
        options={[
          { value: 'feature', label: 'Feature' },
          { value: 'bug_fix', label: 'Bug Fix' },
          { value: 'migration', label: 'Migration' },
        ]}
        error={errors.type?.message}
        {...register('type')}
      />

      <AssigneeSelect
        id="assigneeId"
        users={users}
        isLoading={isLoadingUsers}
        emptyLabel="Não delegar agora"
        error={usersError ?? undefined}
        {...register('assigneeId')}
      />

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          Criar Solicitação
        </Button>
      </div>
    </form>
  );
}
