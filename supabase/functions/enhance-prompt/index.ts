// "✨ Improve" on the Create tab: rewrites a short idea into a detailed prompt
// for the chosen mode, in the user's own language. Free for the user (no credits),
// limited to MAX_PER_HOUR calls per user. The result still goes through the normal
// moderation in `generate` before anything is rendered.
import { admin, corsHeaders, json, requireUser } from '../_shared/http.ts';
import { isHardBlocked } from '../_shared/moderation.ts';

const FAL_KEY = Deno.env.get('FAL_KEY')!;
const LLM_ENDPOINT = 'openrouter/router';
const LLM_MODEL = 'anthropic/claude-haiku-5.5';
const MAX_PER_HOUR = 30;

type Mode = 'video' | 'image' | 'edit';

const GUIDES: Record<Mode, string> = {
  image:
    'It is for a text-to-image model. Describe the subject, setting, composition, lighting, lens or art style and mood. At most 70 words.',
  video:
    'It is for a text- or image-to-video model. Describe the subject, the action as it unfolds, the setting, lighting and mood. Do not describe camera moves (the user picks those separately). At most 70 words.',
  edit:
    'It is an instruction for an image-editing model that changes the photos the user uploaded. Say clearly what to change and what to keep the same (the face, identity, pose). At most 50 words.',
};

const SYSTEM_PROMPT = (mode: Mode) => `You improve prompts for an AI image and video app.
Rewrite the user's idea into one vivid, specific prompt. ${GUIDES[mode]}
Rules:
- Write in the same language as the user's text.
- Keep the user's subject and intent; add detail, do not change the idea.
- Never name real people, celebrities, brands or copyrighted characters; describe them generically instead.
- If the idea is sexual, involves minors in an unsafe way, or is graphically violent or hateful, return the user's text unchanged.
- Output only the prompt itself: no quotes, no title, no explanations.`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const user = await requireUser(req);
  if (!user) return json({ error: 'unauthorized' }, 401);

  const body = (await req.json().catch(() => ({}))) as { prompt?: string; mode?: string };
  const prompt = (body.prompt ?? '').trim();
  const mode: Mode = body.mode === 'image' || body.mode === 'edit' ? body.mode : 'video';
  if (prompt.length < 3 || prompt.length > 1000) return json({ error: 'invalid_prompt' }, 400);
  if (isHardBlocked(prompt)) return json({ error: 'prompt_blocked' }, 400);

  // Rate limit: count this user's calls in the last hour, then log this one.
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from('prompt_assists')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('created_at', since);
  if ((count ?? 0) >= MAX_PER_HOUR) return json({ error: 'rate_limited' }, 429);
  await admin.from('prompt_assists').insert({ user_id: user.id });

  try {
    const res = await fetch(`https://fal.run/${LLM_ENDPOINT}`, {
      method: 'POST',
      headers: { Authorization: `Key ${FAL_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: LLM_MODEL,
        system_prompt: SYSTEM_PROMPT(mode),
        prompt,
        temperature: 0.7,
        max_tokens: 220,
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`llm ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const output = (((await res.json()) as { output?: string }).output ?? '').trim().replace(/^["“]|["”]$/g, '');
    if (!output) throw new Error('llm: empty output');
    return json({ prompt: output.slice(0, 1000) });
  } catch (e) {
    console.error('enhance failed', String(e).slice(0, 300));
    return json({ error: 'provider_error' }, 502);
  }
});
