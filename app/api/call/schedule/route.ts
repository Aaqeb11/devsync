import { NextRequest, NextResponse } from "next/server";
import twilio from "twilio";
import { callContextStore } from "@/app/lib/store";

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, summaries } = await request.json();

    if (!phoneNumber || !summaries) {
      return new NextResponse("Missing phone number or summaries", { status: 400 });
    }

    // 1. Combine all the summaries into a single block of text for the agent to read.
    const digestText = summaries
      .map((s: any, index: number) => `Article ${index + 1}: ${s.title}. ${s.summary}`)
      .join(" \n\n ");

    // 2. Save the digest into our temporary memory, tagged with the user's phone number.
    // Ensure the phone number format matches what Twilio uses (E.164 format, e.g., +1234567890)
    callContextStore.set(phoneNumber, digestText);
    console.log(`Stored digest in memory for: ${phoneNumber}`);

    // 3. Check for Twilio credentials
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioNumber = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !twilioNumber) {
      console.error("Twilio credentials missing in environment variables.");
      return new NextResponse("Server missing Twilio config", { status: 500 });
    }

    // 4. Initialize Twilio client and place the call
    const client = twilio(accountSid, authToken);

    // We need to tell Twilio where to send the webhook when the user answers.
    // In production, this would be your Vercel URL. For local dev, you'd use an Ngrok URL.
    // Let's dynamically get the host from the request headers.
    const protocol = request.headers.get("x-forwarded-proto") || "http";
    const host = request.headers.get("host");
    const webhookUrl = `${protocol}://${host}/api/call/webhook`;

    console.log(`Initiating call to ${phoneNumber}, Webhook URL: ${webhookUrl}`);

    const call = await client.calls.create({
      to: phoneNumber,
      from: twilioNumber,
      url: webhookUrl, // Twilio hits this URL when the user picks up
    });

    return NextResponse.json({ success: true, callSid: call.sid });
  } catch (error) {
    console.error("Error scheduling call:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
