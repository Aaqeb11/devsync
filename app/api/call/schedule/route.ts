
// POST → schedule outbound Twilio call at user's set time
export async function POST(request: Request) {
  return new Response('POST /call/schedule');
}
