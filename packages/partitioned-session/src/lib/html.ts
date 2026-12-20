interface Options {
  lang?: string;
  meta?: string;
  title?: string;
  styles?: string;
  body?: string;
  script?: string;
}

export function html({
  lang = 'en',
  meta = '',
  title = 'Untitled',
  styles = '',
  body = '',
  script = ''
}: Options) {
  return new Response(
    `<!DOCTYPE html><html lang="${lang}"><head>${meta}<title>${title}</title><style>${styles}</style></head><body>${body}<script>${script}</script></body</html>`,
    { headers: { 'Content-Type': 'text/html' } }
  );
}
