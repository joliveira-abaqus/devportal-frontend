'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FileText } from 'lucide-react';
import Button from '@/components/ui/Button';
import ErrorAlert from '@/components/ui/ErrorAlert';
import Input from '@/components/ui/Input';
import LoadingState from '@/components/ui/LoadingState';
import { sanitizeCallbackUrl, useLogin } from '@/hooks/useAuth';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
});

type LoginFormData = z.infer<typeof loginSchema>;

function LoginForm(): React.ReactElement {
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallbackUrl(searchParams.get('callbackUrl'));
  const { login, isLoading, error } = useLogin(callbackUrl);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData): Promise<void> => {
    await login({ email: data.email, password: data.password });
  };

  return (
    <div className="rounded-lg bg-white p-8 shadow-sm dark:bg-gray-800">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {error && <ErrorAlert message={error} />}

        <Input
          id="email"
          type="email"
          label="Email"
          placeholder="seu@email.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          id="password"
          type="password"
          label="Senha"
          placeholder="••••••••"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <Button type="submit" className="w-full" isLoading={isLoading}>
          Entrar
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
        Não tem conta?{' '}
        <Link href="/register" className="font-medium text-brand-600 hover:text-brand-500">
          Registre-se
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage(): React.ReactElement {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <FileText className="mx-auto h-12 w-12 text-brand-600" />
          <h1 className="mt-4 text-3xl font-bold text-gray-900 dark:text-gray-100">DevPortal</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Faça login para acessar o portal
          </p>
        </div>

        <Suspense fallback={<LoadingState variant="form" label="Carregando formulário de login..." />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
