// Step 1 of the Quick Add tool: given a URL, uses ScrapingBee to load that page
// exactly like a real browser would (running any JavaScript on it first, so
// content that loads dynamically actually shows up), then asks Claude to read
// the result and pull out the concert details as clean, structured data.
// This doesn't touch Airtable at all - it just returns a preview for you to
// look over before anything gets saved.

export const maxDuration = 60;

function checkPassword(request) {
  const provided = request.headers.get('x-quick-add-password');
  return provided && provided === process.env.QUICK_ADD_PASSWORD;
}

// Turns the loaded page into a short, focused block of text for the AI.
// Old version kept the first 15,000 characters of raw code, which on sites like
// Wix is almost all menus and styling - the event details came later and got cut off.
// Now we (1) save useful "hidden" info like the page title, social-share tags and
// structured event data, then (2) strip ALL tags so only readable words remain.
function cleanHtmlForExtraction(html) {
  const pieces = [];

  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (title) pieces.push('PAGE TITLE: ' + title[1]);

  const metaTags = html.match(/<meta[^>]+(?:og:|twitter:|name="description")[^>]*>/gi) || [];
  if (metaTags.length) pieces.push('META TAGS: ' + metaTags.join(' ').slice(0, 2000));

  const jsonLd = html.match(/<script[^>]+application\/ld\+json[^>]*>[\s\S]*?<\/script>/gi) || [];
  if (jsonLd.length) {
    pieces.push('STRUCTURED DATA: ' + jsonLd.map((j) => j.replace(/<[^>]+>/g, '')).join(' ').slice(0, 4000));
  }

  const visibleText = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<a\s[^>]*href="([^"]*)"[^>]*>/gi, ' [link: $1] ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
  pieces.push('VISIBLE PAGE TEXT: ' + visibleText.slice(0, 20000));

  return pieces.join('\n\n');
}

const EXTRACTION_PROMPT = `You are helping extract concert/event information from a webpage.
Read the page content below and return ONLY a JSON object (no markdown code fences, no extra text) with these exact keys:

{
  "title": "the event/concert name",
  "date": "YYYY-MM-DD format, or null if you can't find one",
  "time": "plain text like '7:30 PM', or null if you can't find one",
  "venue": "the venue/location name, or null",
  "presenter": "the organization or ensemble presenting it, or null",
  "description": "a plain-text description of the event, 2-4 sentences, no HTML tags",
  "ticketLink": "a URL to buy tickets if you can find one, or null",
  "ticketPrice": "price like '$25' or 'Free', or null"
}

If you genuinely cannot find a piece of information, use null for that field rather than guessing.

Page content:
`;

export async function POST(request) {
  if (!checkPassword(request)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { url } = await request.json();
    if (!url) {
      return Response.json({ error: 'No URL provided' }, { status: 400 });
    }

    const pageRes = await fetch(
      `https://app.scrapingbee.com/api/v1/?api_key=${process.env.SCRAPINGBEE_API_KEY}&url=${encodeURIComponent(url)}&render_js=true&wait=3000&block_resources=false`
    );
    if (!pageRes.ok) {
      const errText = await pageRes.text();
      return Response.json({ error: `Could not load that page (${pageRes.status}): ${errText.slice(0, 200)}` }, { status: 400 });
    }
    const html = await pageRes.text();
    console.log('quick-add: page length', html.length, 'url', url);
    const cleanedHtml = cleanHtmlForExtraction(html);
    console.log('quick-add: cleaned text sample', cleanedHtml.slice(0, 500));

    const aiRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1000,
        messages: [{ role: 'user', content: `Today's date is ${new Date().toISOString().slice(0, 10)}. If the page gives a date without a year, assume the next upcoming occurrence.\n\n` + EXTRACTION_PROMPT + cleanedHtml }],
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      return Response.json({ error: `AI extraction failed: ${errText.slice(0, 300)}` }, { status: 500 });
    }

    const aiData = await aiRes.json();
    const rawText = aiData.content?.[0]?.text || '{}';

    // The AI sometimes wraps its answer in ```json fences or adds a stray sentence
    // before/after the JSON even when told not to - this pulls out just the JSON
    // object itself so parsing works reliably either way.
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    const cleanedJson = jsonMatch ? jsonMatch[0] : rawText;

    let extracted;
    try {
      extracted = JSON.parse(cleanedJson);
    } catch {
      return Response.json({ error: `Could not understand the AI response - try again. Raw response: ${rawText.slice(0, 200)}` }, { status: 500 });
    }

    return Response.json({ ...extracted, sourceUrl: url });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}