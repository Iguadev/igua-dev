export function LoginIllustration() {
  return (
    <picture aria-hidden="true" className="block w-full">
      <source
        media="(min-width: 56rem) and (prefers-reduced-motion: reduce), (min-width: 56rem) and (update: slow)"
        srcSet="/brand/login-welcome.svg#still"
      />
      <source media="(min-width: 56rem)" srcSet="/brand/login-welcome.svg" />
      <img
        src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
        alt=""
        width={600}
        height={530}
        className="block h-auto w-full"
      />
    </picture>
  );
}
