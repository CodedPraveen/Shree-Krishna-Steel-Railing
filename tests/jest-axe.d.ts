declare module "jest-axe" {
  export function axe(
    container: Element | Document,
  ): Promise<{ violations: unknown[] }>;
}
