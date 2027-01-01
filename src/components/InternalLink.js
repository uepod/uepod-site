import Link from "next/link";

function isInternalHref(href) {
  if (!href || typeof href !== "string") return false;
  if (href.startsWith("mailto:") || href.startsWith("tel:")) return false;
  if (href.startsWith("#")) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return false;
  return href.startsWith("/");
}

export default function InternalLink({ href, children, ...props }) {
  if (!isInternalHref(href)) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} {...props}>
      {children ?? null}
    </Link>
  );
}
