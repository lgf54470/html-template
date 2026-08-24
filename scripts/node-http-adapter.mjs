import { Readable } from 'node:stream';

export function toFetchRequest(request) {
  const protocol = request.headers['x-forwarded-proto'] ?? 'http';
  const host = request.headers.host ?? 'localhost';
  const url = `${protocol}://${host}${request.url ?? '/'}`;
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (Array.isArray(value)) value.forEach((item) => headers.append(name, item));
    else if (value !== undefined) headers.set(name, value);
  }
  const init = { method: request.method, headers, duplex: 'half' };
  if (!['GET', 'HEAD'].includes(request.method)) init.body = Readable.toWeb(request);
  return new Request(url, init);
}

export async function sendFetchResponse(response, serverResponse) {
  serverResponse.statusCode = response.status;
  response.headers.forEach((value, name) => serverResponse.setHeader(name, value));
  if (!response.body) return serverResponse.end();
  for await (const chunk of Readable.fromWeb(response.body)) serverResponse.write(chunk);
  serverResponse.end();
}
