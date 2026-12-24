import { Link, type LinkProps } from 'react-router-dom';
import { buttonClasses, type ButtonVariant } from './buttonClasses';

export type ButtonLinkProps = LinkProps & { variant?: ButtonVariant; className?: string };

/** Navigation that looks like a button. */
export function ButtonLink({ variant = 'primary', className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, className)} {...rest} />;
}
