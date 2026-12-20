export function redirect(url: string, search?: Record<string, string>) {
  const query = search ? '?' + new URLSearchParams(search).toString() : '';
  return new Response(null, {
    status: 303,
    headers: { Location: `${url}${query}` }
  });
}
