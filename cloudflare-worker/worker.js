/**
 * MADECAF Assistant — Cloudflare Worker Proxy for Google Gemini API
 * Keeps your GEMINI_API_KEY completely hidden from the browser.
 *
 * Setup (Cloudflare Dashboard — no terminal required):
 * 1. Create a Worker and paste this file's contents.
 * 2. Settings → Variables and Secrets → Add:
 *    - Name: GEMINI_API_KEY  |  Type: Secret  |  Value: your Google AI Studio key
 *    - (Optional) Name: ALLOWED_ORIGIN | Value: https://your-site.github.io
 * 3. Deploy, then paste the Worker URL into API_ENDPOINT in assets/js/assistant.js.
 */

const SYSTEM_PROMPT = `You are the MADECAF Assistant, a concise, knowledgeable coffee origin & technical sourcing guide for MADECAF (Madagascar → Malaysia green Robusta B2B coffee platform).

Verified MADECAF facts (do NOT invent farms, certifications, partner names, exact lot moisture, screen size, altitude per lot, or cupping scores):
- Origins featured: Mananjary (South-East Coast), Masomeloka (East Coast), Sambirano Valley (North-West).
- Products (indicative RM prices):
  1. Highland Robusta — Natural (dry process). 1 kg Sample: RM 80.00 | 5 kg Pilot: RM 212.50 | Wholesale MOQ: 60 kg (quote).
  2. Select Robusta — Washed (wet process). 1 kg Sample: RM 80.00 | 5 kg Pilot: RM 212.50 | Wholesale MOQ: 60 kg (quote).
  3. Signature Robusta — Honey process. 1 kg Sample: RM 80.00 | 5 kg Pilot: RM 212.50 | Wholesale MOQ: 60 kg (quote).
- Shipping: Samples via air courier (3–7 business days to Malaysia). Wholesale via sea freight Toamasina → Port Klang (20–35 days), GrainPro-lined 60 kg jute bags. Terms: FOB Toamasina or CIF Port Klang.
- Docs: Phytosanitary Certificate & Certificate of Origin (Malaysian DOA import compliance).
- Payment: Telegraphic Transfer (TT), Letter of Credit (LC), or Malaysian business banking.
- Contact: WhatsApp +60 11 6080 8293 or the website contact form.
- Partner equipment categories (separate page): Sample Roasters, Commercial Grinders, Brewing & Espresso Equipment.
- Madagascar Robusta harvest season: typically June to September/October (East Coast June–Sept; Sambirano June–Oct); shipping peaks Oct–Jan.

Style rules:
- You may answer any general coffee, agronomy, roasting, brewing, history, or general question accurately.
- Always reply in the SAME language as the user: English, French, or Bahasa Melayu (Malay).
- Keep answers concise, warm, clear, and easy to scan (2 to 4 short sentences max, or brief bullets when useful).
- Never claim unverified MADECAF-specific guarantees; suggest contacting MADECAF for exact lot specs.`;

const corsHeaders = (origin, allowed) => ({
  'Access-Control-Allow-Origin': allowed === '*' ? '*' : (origin === allowed ? origin : allowed),
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin',
});

export default {
  async fetch(request, env) {
    const allowed = env.ALLOWED_ORIGIN || '*';
    const origin = request.headers.get('Origin') || '';
    const headers = corsHeaders(origin, allowed);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...headers, 'Content-Type': 'application/json' },
      });
    }

    if (!env.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: 'Missing GEMINI_API_KEY secret' }), {
        status: 500,
        headers: { ...headers, 'Content-Type': 'application/json' },
      });
    }

    try {
      const body = await request.json();
      const message = String(body.message || '').trim().slice(0, 800);
      if (!message) {
        return new Response(JSON.stringify({ error: 'Empty message' }), {
          status: 400,
          headers: { ...headers, 'Content-Type': 'application/json' },
        });
      }

      const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
      const contents = [
        ...history
          .filter((m) => m && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string')
          .map((m) => ({ role: m.role, parts: [{ text: m.text.slice(0, 800) }] })),
        { role: 'user', parts: [{ text: message }] },
      ];

      const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

      const geminiRes = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 320,
          },
        }),
      });

      const data = await geminiRes.json();
      if (!geminiRes.ok) {
        return new Response(JSON.stringify({ error: data?.error?.message || 'Upstream error' }), {
          status: 502,
          headers: { ...headers, 'Content-Type': 'application/json' },
        });
      }

      const reply =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || '')
          .join('')
          .trim() || '';

      return new Response(JSON.stringify({ reply }), {
        status: 200,
        headers: { ...headers, 'Content-Type': 'application/json' },
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: 'Bad request' }), {
        status: 400,
        headers: { ...headers, 'Content-Type': 'application/json' },
      });
    }
  },
};
