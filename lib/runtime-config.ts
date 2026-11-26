/**
 * Utilidades para detectar en tiempo de ejecución si las integraciones reales
 * (MongoDB Atlas y Twilio) están configuradas o si el sistema debe operar
 * en modo autónomo / demo sin dependencias externas.
 */

export function isDatabaseConfigured(): boolean {
  const uri = (process.env.MONGODB_URI || '').trim();
  if (!uri) return false;
  if (uri.includes('xxxxx') || uri.includes('admin:password@cluster0')) {
    return false;
  }
  return uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://');
}

export function isTwilioConfigured(): boolean {
  const accountSid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
  const authToken = (process.env.TWILIO_AUTH_TOKEN || '').trim();
  const apiKey = (process.env.TWILIO_API_KEY || '').trim();
  const apiSecret = (process.env.TWILIO_API_SECRET || '').trim();
  const twimlAppSid = (process.env.TWILIO_TWIML_APP_SID || '').trim();

  if (!accountSid || !authToken || !apiKey || !apiSecret || !twimlAppSid) {
    return false;
  }

  const placeholders = ['xxxx', 'your_', 'example'];
  const values = [accountSid, authToken, apiKey, apiSecret, twimlAppSid];
  return !values.some((val) =>
    placeholders.some((p) => val.toLowerCase().includes(p))
  );
}
