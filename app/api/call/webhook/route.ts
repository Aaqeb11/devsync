import { NextRequest, NextResponse } from "next/server";
import { callContextStore } from "@/app/lib/store";

export async function POST(request: NextRequest) {
  try {
    // 1. Twilio sends data as Form URL-Encoded, so we parse it this way.
    const formData = await request.formData();
    const toPhoneNumber = formData.get("To") as string;
    const callSid = formData.get("CallSid") as string;

    console.log(`Webhook triggered for call ${callSid} to ${toPhoneNumber}`);

    // 2. Look up the summaries from our temporary memory using the phone number
    const digestText = callContextStore.get(toPhoneNumber) || "You have no new articles in your digest today.";

    // 3. Clear it from memory so we don't leak memory (since state is ephemeral)
    callContextStore.delete(toPhoneNumber);

    // 4. Build the TwiML instructions
    // We connect the call to the ElevenLabs Conversational AI WebSocket.
    // We pass the digestText as a dynamic variable so the Agent prompt can use it.
    const elevenLabsAgentId = process.env.ELEVENLABS_AGENT_ID;
    
    if (!elevenLabsAgentId) {
       console.error("Missing ELEVENLABS_AGENT_ID in env vars");
       return new NextResponse("Server configuration error", { status: 500 });
    }

    // Notice we use the <Parameter> tag to pass the dynamic variable.
    // In your ElevenLabs Agent prompt, you should use {{daily_digest}} where you want the agent to read it.
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
      <Response>
        <Connect>
          <Stream url="wss://api.elevenlabs.io/v1/convai/conversation?agent_id=${elevenLabsAgentId}">
            <Parameter name="dynamic_variables" value='{"daily_digest": ${JSON.stringify(digestText)}}' />
          </Stream>
        </Connect>
      </Response>`;

    // 5. Return the XML response to Twilio
    return new NextResponse(twiml, {
      headers: {
        "Content-Type": "text/xml",
      },
    });
  } catch (error) {
    console.error("Error handling Twilio webhook:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
