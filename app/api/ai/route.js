export async function POST(req) {
  try {
    const { prompt } = await req.json();

    const apiKey = process.env.OLLAMA_API_KEY;
    const endpoint = process.env.OLLAMA_ENDPOINT || "https://api.routerai.com/v1/analyze"; // Ganti dengan endpoint yang sesuai

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "OLLAMA_API_KEY belum diisi di .env.local" }),
        { status: 500 }
      );
    }

    // Log request yang dikirim
    console.log("Sending request to Ollama API", { prompt });

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        prompt: prompt,
        max_tokens: 100, // Sesuaikan parameter ini sesuai kebutuhan
      }),
    });

    // Log response
    console.log("Received response from Ollama API:", response.status);

    const rawText = await response.text();
    let data;
    try {
      data = JSON.parse(rawText);
    } catch (err) {
      console.error("Error parsing response", err);
      return new Response(
        JSON.stringify({ error: "Response bukan JSON", detail: rawText }),
        { status: 500 }
      );
    }

    if (!response.ok) {
      console.error("API error", data);
      return new Response(
        JSON.stringify({
          error: data.error?.message || "Gagal memanggil API Ollama",
        }),
        { status: response.status }
      );
    }

    const text = data?.message || "Tidak ada respons dari API";
    return new Response(JSON.stringify({ text }));
  } catch (error) {
    console.error("Error in POST request", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Terjadi error di server API",
      }),
      { status: 500 }
    );
  }
}