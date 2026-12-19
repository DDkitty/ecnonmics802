export default {
    async fetch(request, env) {
        const headers = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Cache-Control': 'no-store'
        };
        if (request.method === 'OPTIONS') return new Response(null, {headers});
        const path = new URL(request.url).pathname;
        if (request.method !== 'POST' || !['/register', '/login'].includes(path)) {
            return new Response(null, {status: 404, headers});
        }
        const input = await request.json().catch(() => null);
        if (typeof input?.phone !== 'string' || !/^1[3-9]\d{9}$/.test(input.phone) ||
            typeof input.key !== 'string' || !/^[a-f0-9]{64}$/.test(input.key)) {
            return new Response(null, {status: 400, headers});
        }
        const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input.key));
        const digest = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
        let ok;
        if (path === '/register') {
            const result = await env.DB.prepare(
                'UPDATE OR IGNORE invitations SET phone = ? WHERE digest = ? AND phone IS NULL'
            ).bind(input.phone, digest).run();
            ok = result.meta.changes === 1;
        } else {
            ok = await env.DB.prepare(
                'SELECT 1 FROM invitations WHERE phone = ? AND digest = ?'
            ).bind(input.phone, digest).first();
        }
        return new Response(null, {status: ok ? 204 : 403, headers});
    }
};
