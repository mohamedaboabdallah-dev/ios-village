import { Link as RouterLink } from "react-router";
import type { AnchorHTMLAttributes } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/** In-app links go through the router; anything external or protocol-based stays a plain <a>. */
export default function Link({ href, ...rest }: Props) {
  const external = /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("//");
  if (external) return <a href={href} {...rest} />;
  return <RouterLink to={href} {...rest} />;
}
