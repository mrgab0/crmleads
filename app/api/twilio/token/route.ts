import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateVoiceToken } from '@/lib/twilio';
import { isTwilioConfigured } from '@/lib/runtime-config';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const identity = session.user?.email || 'agent-default';

    if (!isTwilioConfigured()) {
      return NextResponse.json({
        token: 'demo-mode-token',
        identity,
        demoMode: true,
      });
    }

    const token = generateVoiceToken(identity);

    return NextResponse.json({ token, identity, demoMode: false });
  } catch (error: unknown) {
    console.error('Error generando Twilio Voice Token:', error);
    const message = error instanceof Error ? error.message : 'Error al generar token de voz';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
