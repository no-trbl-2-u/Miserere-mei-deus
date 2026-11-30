import type { PlayLogError } from './contract';

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers },
    });
}

export function error(status: number, message: string, reasons?: string[], headers?: Record<string, string>): Response {
    const body: PlayLogError = reasons ? { error: message, reasons } : { error: message };
    return json(body, status, headers);
}

export async function readJsonBody(
    request: Request,
    maxBytes: number,
    invalid: string,
): Promise<{ ok: true; body: unknown } | { ok: false; response: Response }> {
    const declared = Number(request.headers.get('Content-Length'));
    if (Number.isFinite(declared) && declared > maxBytes) {
        return { ok: false, response: error(413, 'body too large') };
    }
    const text = await request.text();
    if (new TextEncoder().encode(text).length > maxBytes) {
        return { ok: false, response: error(413, 'body too large') };
    }
    try {
        return { ok: true, body: JSON.parse(text) };
    } catch {
        return { ok: false, response: error(400, invalid, ['body: not valid JSON']) };
    }
}
