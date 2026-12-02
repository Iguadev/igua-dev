import welcomeIllustration from '../../public/brand/login-welcome.svg';

export function LoginIllustration() {
  return (
    <picture aria-hidden="true" className="block w-full">
      <source
        media="(min-width: 56rem) and (prefers-reduced-motion: reduce), (min-width: 56rem) and (update: slow)"
        srcSet={`${welcomeIllustration.src}#still`}
      />
      <source media="(min-width: 56rem)" srcSet={welcomeIllustration.src} />
      <img
        src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
        alt=""
        width={welcomeIllustration.width}
        height={welcomeIllustration.height}
        className="block h-auto w-full"
      />
    </picture>
  );
}
