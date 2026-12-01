const assets = /* BUILD_ASSETS */ null;
const maxPayloadBytes = 512 * 1024;
const collections = ['paths','experiments','skills','tasks','goals'];

function json(value, status = 200) {
  return Response.json(value, {status, headers:{'Cache-Control':'no-store'}});
}

function validState(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
    && value.answers && typeof value.answers === 'object' && !Array.isArray(value.answers)
    && Object.values(value.answers).every(answer => typeof answer === 'string')
    && (!value.profile || (typeof value.profile.title === 'string'
      && typeof value.profile.stage === 'string' && Number.isFinite(value.profile.hours)
      && Number.isFinite(value.profile.budget)))
    && collections.every(name => Array.isArray(value[name]) && value[name].every(item =>
      item && typeof item === 'object' && typeof item.id === 'string'
      && typeof item.title === 'string'
      && (name !== 'experiments' || typeof item.outcome === 'string')
      && (name !== 'tasks' || typeof item.date === 'string')));
}

async function workspace(request, env, url) {
  if (!['GET','PUT'].includes(request.method)) return json({error:'method'},405);
  // Sites injects the signed-in identity at the hosting boundary.
  const userId = request.headers.get('oai-authenticated-user-id');
  const email = request.headers.get('oai-authenticated-user-email');
  if (!userId || !email) return json({signedIn:false},401);

  if (request.method === 'GET') {
    const row = await env.DB.prepare('SELECT payload, revision FROM workspaces WHERE user_id = ?').bind(userId).first();
    return json({signedIn:true,account:userId,data:row ? JSON.parse(row.payload) : null,revision:row?.revision ?? 0});
  }

  if (request.headers.get('Origin') !== url.origin
      || request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') {
    return json({error:'origin_or_content_type'},403);
  }
  const reader = request.body?.getReader();
  if (!reader) return json({error:'invalid_payload'},400);
  const decoder = new TextDecoder();
  let size = 0;
  let raw = '';
  while (true) {
    const {value,done} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxPayloadBytes) {
      await reader.cancel();
      return json({error:'payload_too_large'},413);
    }
    raw += decoder.decode(value,{stream:true});
  }
  let input;
  try { input = JSON.parse(raw + decoder.decode()); }
  catch { return json({error:'invalid_json'},400); }
  if (!input || !Number.isSafeInteger(input.revision) || input.revision < 0 || !validState(input.data)) {
    return json({error:'invalid_payload'},400);
  }

  if (input.account !== userId) return json({error:'account_changed'},409);
  const revision = input.revision + 1;
  const payload = JSON.stringify(input.data);
  const result = input.revision === 0
    ? await env.DB.prepare('INSERT OR IGNORE INTO workspaces (user_id,revision,payload) VALUES (?,1,?)')
        .bind(userId,payload).run()
    : await env.DB.prepare('UPDATE workspaces SET revision = ?, payload = ? WHERE user_id = ? AND revision = ?')
        .bind(revision,payload,userId,input.revision).run();
  if (result.meta.changes !== 1) return json({error:'revision_conflict'},409);
  return json({revision});
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/workspace') {
      try { return await workspace(request,env,url); }
      catch { return json({error:'workspace_unavailable'},503); }
    }
    const body = assets?.[url.pathname];
    if (!Object.hasOwn(assets ?? {},url.pathname)) return new Response('Not found',{status:404});
    if (!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed',{status:405});
    const type = url.pathname.endsWith('.js') ? 'text/javascript' : url.pathname.endsWith('.css') ? 'text/css' : 'text/html';
    return new Response(request.method === 'HEAD' ? null : body, {headers:{
      'Content-Type':type+'; charset=utf-8',
      'Cache-Control':'no-cache',
      'X-Content-Type-Options':'nosniff',
      'Referrer-Policy':'strict-origin-when-cross-origin'
    }});
  }
};
