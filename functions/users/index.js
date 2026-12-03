import { createClient } from '@supabase/supabase-js';

const JSON_HEADERS = {
  'content-type': 'application/json; charset=UTF-8',
  'Access-Control-Allow-Origin': '*',
};

/** @param {unknown} body @param {number} status */
function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: JSON_HEADERS,
  });
}

/** @param {import('@edgeone/types').CloudFunctionContext} context */
export async function onRequest({ request, params, env }) {
  if (!env?.SUPABASE_URL || !env?.SUPABASE_KEY) {
    return jsonResponse(
      {
        error: 'Missing SUPABASE_URL or SUPABASE_KEY environment variables',
        users: [],
      },
      500
    );
  }

  try {
    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_KEY);

    const { data, error } = await supabase.from('users').select('*');

    if (error) {
      return jsonResponse(
        { error: error.message ?? 'Supabase query failed', users: [] },
        502
      );
    }

    return jsonResponse({ users: data ?? [] }, 200);
  } catch (err) {
    return jsonResponse(
      {
        error:
          err instanceof Error
            ? err.message
            : 'Unexpected error while fetching users',
        users: [],
      },
      502
    );
  }
}
