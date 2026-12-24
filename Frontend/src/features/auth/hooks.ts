import { useMutation } from '@tanstack/react-query';
import { login, register } from './api';
import { useAuth } from './context';

export function useLogin() {
  const { signIn } = useAuth();
  return useMutation({ mutationFn: login, onSuccess: signIn });
}

export function useRegister() {
  const { signIn } = useAuth();
  return useMutation({ mutationFn: register, onSuccess: signIn });
}
