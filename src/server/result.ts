export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export const attempt = async <T, const E>(
  operation: () => Promise<T>,
  error: E
): Promise<Result<T, E>> => {
  try {
    return { ok: true, value: await operation() };
  } catch {
    return { ok: false, error };
  }
};
