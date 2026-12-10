'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUsers } from '@/hooks/useUsers';
import { useCreateRequest } from '@/hooks/useCreateRequest';
import { REQUEST_TYPES, type UserSummary } from '@/types';

export const requestFormSchema = z.object({
  title: z.string().min(3, 'Título deve ter pelo menos 3 caracteres'),
  description: z.string().min(10, 'Descrição deve ter pelo menos 10 caracteres'),
  type: z.enum(REQUEST_TYPES),
  assigneeId: z.string().optional(),
});

export type RequestFormData = z.infer<typeof requestFormSchema>;

export interface UseRequestFormReturn {
  register: UseFormRegister<RequestFormData>;
  errors: FieldErrors<RequestFormData>;
  onSubmit: (event?: React.BaseSyntheticEvent) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  submitError: string | null;
  users: UserSummary[];
  isLoadingUsers: boolean;
  usersError: string | null;
}

/** Encapsula validação Zod, estado de formulário, lista de usuários e submissão de solicitação */
export function useRequestForm(): UseRequestFormReturn {
  const router = useRouter();
  const { users, isLoading: isLoadingUsers, error: usersError } = useUsers();
  const { createRequest, isSubmitting, error: submitError } = useCreateRequest();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RequestFormData>({
    resolver: zodResolver(requestFormSchema),
    defaultValues: {
      type: 'feature',
      assigneeId: '',
    },
  });

  const submitHandler = useCallback(
    async (data: RequestFormData): Promise<void> => {
      const created = await createRequest({
        title: data.title,
        description: data.description,
        type: data.type,
        ...(data.assigneeId ? { assigneeId: data.assigneeId } : {}),
      });

      if (created) {
        router.push(`/requests/${created.id}`);
      }
    },
    [createRequest, router],
  );

  const onCancel = useCallback((): void => {
    router.back();
  }, [router]);

  return {
    register,
    errors,
    onSubmit: handleSubmit(submitHandler),
    onCancel,
    isSubmitting,
    submitError,
    users,
    isLoadingUsers,
    usersError,
  };
}
