import { useIsDesktop } from '@/shared/device/useIsDesktop';
import { useAuth } from './context';

/** The dashboard's top bar already has the location button, so pages leave theirs out. */
export function useBarHasLocation(): boolean {
  const isDesktop = useIsDesktop();
  return useAuth().user !== null && isDesktop;
}
