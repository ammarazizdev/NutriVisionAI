import {api, ApiError} from '../src/services/api/client';
import {tokenStorage} from '../src/services/tokenStorage';
import {useAuthStore} from '../src/stores/authStore';

const user = {
  id: 'u1',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  emailVerified: true,
  onboardingCompleted: false,
  timezone: 'UTC',
  createdAt: '2026-12-03T00:00:00Z',
};

let refreshCounter = 0;
const session = (n: number) => ({
  user,
  tokens: {
    accessToken: `access-${n}`,
    accessTokenExpiresIn: 900,
    refreshToken: `refresh-token-number-${n}-xxxxxxxxxxxxxxxx`,
    refreshTokenExpiresAt: '2027-01-01T00:00:00Z',
  },
});

const json = (status: number, body?: unknown) =>
  ({
    status,
    ok: status >= 200 && status < 300,
    text: async () => (body === undefined ? '' : JSON.stringify(body)),
    clone() {
      return {json: async () => body};
    },
  }) as unknown as Response;

type Handler = (url: string, init: RequestInit) => Response | Promise<Response>;
let handler: Handler;
const fetchMock = jest.fn((url: string, init: RequestInit) => Promise.resolve(handler(url, init)));
(global as unknown as {fetch: typeof fetch}).fetch = fetchMock as unknown as typeof fetch;

const calls = (path: string) => fetchMock.mock.calls.filter(([u]) => u.endsWith(path)).length;
const authHeader = (init: RequestInit) => (init.headers as Record<string, string>).Authorization;

beforeEach(async () => {
  fetchMock.mockClear();
  refreshCounter = 0;
  await tokenStorage.clear();
  useAuthStore.setState({status: 'signedOut', user: null, accessToken: null, accessExpiresAt: 0, signOutReason: null});
});

it('applySession stores the refresh token in the keychain, access token only in memory', async () => {
  await useAuthStore.getState().applySession(session(1));
  expect(await tokenStorage.getRefreshToken()).toBe(session(1).tokens.refreshToken);
  expect(useAuthStore.getState()).toMatchObject({status: 'signedIn', accessToken: 'access-1'});
});

it('attaches the bearer token to authenticated requests', async () => {
  await useAuthStore.getState().applySession(session(1));
  handler = () => json(200, {user});
  await api.get('/users/me');
  expect(authHeader(fetchMock.mock.calls[0]![1])).toBe('Bearer access-1');
});

it('refreshes once on TOKEN_EXPIRED and retries, sharing one refresh across concurrent calls', async () => {
  await useAuthStore.getState().applySession(session(1));
  handler = (url, init) => {
    if (url.endsWith('/auth/refresh')) return json(200, session(2 + refreshCounter++));
    return authHeader(init) === 'Bearer access-1'
      ? json(401, {error: {code: 'TOKEN_EXPIRED', message: 'expired'}})
      : json(200, {ok: true});
  };
  const results = await Promise.all([api.get('/a'), api.get('/b'), api.get('/c')]);
  expect(results).toEqual([{ok: true}, {ok: true}, {ok: true}]);
  expect(calls('/auth/refresh')).toBe(1);
  expect(useAuthStore.getState().accessToken).toBe('access-2');
  expect(await tokenStorage.getRefreshToken()).toBe(session(2).tokens.refreshToken);
});

it('refreshes proactively when the access token is about to expire', async () => {
  await useAuthStore.getState().applySession(session(1));
  useAuthStore.setState({accessExpiresAt: Date.now() + 5_000});
  handler = url => (url.endsWith('/auth/refresh') ? json(200, session(2)) : json(200, {ok: true}));
  await api.get('/users/me');
  expect(calls('/auth/refresh')).toBe(1);
  const meCall = fetchMock.mock.calls.find(([u]) => u.endsWith('/users/me'))!;
  expect(authHeader(meCall[1])).toBe('Bearer access-2');
});

it('signs out with a reason when the refresh token was reused', async () => {
  await useAuthStore.getState().applySession(session(1));
  handler = url =>
    url.endsWith('/auth/refresh')
      ? json(401, {error: {code: 'REFRESH_REUSED', message: 'reused'}})
      : json(401, {error: {code: 'TOKEN_EXPIRED', message: 'expired'}});
  await expect(api.get('/users/me')).rejects.toBeInstanceOf(ApiError);
  const s = useAuthStore.getState();
  expect(s.status).toBe('signedOut');
  expect(s.user).toBeNull();
  expect(s.signOutReason).toMatch(/security/);
  expect(await tokenStorage.getRefreshToken()).toBeNull();
});

it('keeps the session when the network is down during bootstrap', async () => {
  await useAuthStore.getState().applySession(session(1));
  useAuthStore.setState({status: 'booting', accessToken: null});
  handler = () => {
    throw new TypeError('Network request failed');
  };
  await useAuthStore.getState().bootstrap();
  expect(useAuthStore.getState().status).toBe('signedIn');
  expect(await tokenStorage.getRefreshToken()).toBeTruthy();
});

it('bootstrap without a stored token ends signed out', async () => {
  useAuthStore.setState({status: 'booting'});
  await useAuthStore.getState().bootstrap();
  expect(useAuthStore.getState().status).toBe('signedOut');
  expect(fetchMock).not.toHaveBeenCalled();
});

it('logout clears local state and revokes the session on the server', async () => {
  await useAuthStore.getState().applySession(session(1));
  handler = () => json(204);
  await useAuthStore.getState().signOut();
  expect(useAuthStore.getState().status).toBe('signedOut');
  expect(await tokenStorage.getRefreshToken()).toBeNull();
  const logoutCall = fetchMock.mock.calls.find(([u]) => u.endsWith('/auth/logout'))!;
  expect(JSON.parse(String(logoutCall[1].body))).toEqual({refreshToken: session(1).tokens.refreshToken});
});

it('maps validation errors to fields', () => {
  const e = new ApiError(400, 'VALIDATION_ERROR', 'bad', [
    {path: 'email', message: 'Enter a valid email address'},
    {path: 'password', message: 'Too short'},
  ]);
  expect(e.fieldErrors()).toEqual({email: 'Enter a valid email address', password: 'Too short'});
});
