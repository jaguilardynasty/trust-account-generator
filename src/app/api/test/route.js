export async function GET() {
  return Response.json({ 
    message: "Test API route works!", 
    timestamp: new Date().toISOString()
  });
} 