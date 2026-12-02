export async function GET() {
  // TODO: After AdSense approval, replace with your real pub-xxx
  const adsTxt = `google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0`;
  return new Response(adsTxt, {
    headers: { "Content-Type": "text/plain" },
  });
}
