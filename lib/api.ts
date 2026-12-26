import { SessionEndedError } from '@/lib/auth';
import { appConfig } from '@/lib/env';
import { getAccessToken, getSessionNumber, refreshAccessToken } from '@/store/auth-store';

/** An error answer from the Gaze API. Decide what to do from the code, not from the message. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ApiRequest {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
}

/**
 * Calls the Gaze API as the signed-in user and returns the "data" part of the answer. Throws SessionEndedError when they
 * sign out before the answer arrives, so it never reaches the next person who signs in on this phone.
 */
export async function callApi<T>(path: string, request: ApiRequest = {}): Promise<T> {
  const session = getSessionNumber();
  let response = await send(path, request, await getAccessToken());
  requireSameSession(session);
  if (response.status === 401) {
    // The phone's clock can be wrong, so the server may see an expired token that looked valid here
    response = await send(path, request, await refreshAccessToken());
  }
  const data = await readData<T>(response);
  requireSameSession(session);
  return data;
}

function requireSameSession(session: number): void {
  if (session !== getSessionNumber()) throw new SessionEndedError();
}

function send(path: string, { method = 'GET', body }: ApiRequest, accessToken: string): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json', Authorization: `Bearer ${accessToken}` };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  return fetch(`${appConfig.apiBaseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function readData<T>(response: Response): Promise<T> {
  // A proxy or a stopped server can answer with something that is not JSON
  const answer = await response.json().catch(() => null);
  if (!response.ok || !answer) {
    throw new ApiError(response.status, answer?.code ?? 'UNKNOWN', answer?.message ?? 'Gaze could not be reached');
  }
  return answer.data as T;
}
