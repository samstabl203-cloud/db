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
    console.error(
      'Missing SUPABASE_URL or SUPABASE_KEY environment variables'
    );
    return jsonResponse(
      {
        error: 'Missing SUPABASE_URL or SUPABASE_KEY environment variables',
        code: 'MISSING_ENV',
        users: [],
      },
      500
    );
  }

  try {
    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_KEY);

    const { data, error } = await supabase.from('users').select('*');

    if (error) {
      // Log the full Supabase detail server-side; return a sanitized message.
      console.error('Supabase query failed:', error);

      return jsonResponse(
        {
          error: 'Failed to query users.',
          code: 'QUERY_FAILED',
          users: [],
        },
        502
      );
    }

    return jsonResponse({ users: data ?? [] }, 200);
  } catch (err) {
    // Log the full exception server-side; never expose internals to clients.
    console.error('Unexpected error while fetching users:', err);

    return jsonResponse(
      {
        error: 'Unexpected error while fetching users.',
        code: 'UNEXPECTED',
        users: [],
      },
      502
    );
  }
}
