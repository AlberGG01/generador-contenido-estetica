import { NextRequest, NextResponse } from 'next/server';

interface GenerateRequest {
  personaje: string;      // base64
  escenario: string;      // base64
  productos: string[];    // base64 array
  descripcion: string;
  dimImagen1: string;
  dimImagen2: string;
  dimImagen3: string;
}

// Helper function to convert base64 data URL to Blob
function base64ToBlob(base64DataUrl: string): { blob: Blob; mimeType: string; extension: string } {
  const [header, base64Data] = base64DataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);base64/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

  const byteCharacters = atob(base64Data);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: mimeType });

  const extensionMap: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  };
  const extension = extensionMap[mimeType] || 'jpg';

  return { blob, mimeType, extension };
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();

    const webhookUrl = process.env.N8N_WEBHOOK_URL;
    if (!webhookUrl) {
      return NextResponse.json(
        { success: false, error: 'Webhook URL not configured' },
        { status: 500 }
      );
    }

    console.log('=== API Generate Request ===');
    console.log('Webhook URL:', webhookUrl);

    // Create FormData with files
    const formData = new FormData();

    // Convert base64 images to Blobs and add as files
    if (body.personaje) {
      const personaje = base64ToBlob(body.personaje);
      formData.append('personaje', personaje.blob, `personaje.${personaje.extension}`);
      console.log('Personaje file size:', personaje.blob.size, 'bytes');
    }

    if (body.escenario) {
      const escenario = base64ToBlob(body.escenario);
      formData.append('escenario', escenario.blob, `escenario.${escenario.extension}`);
      console.log('Escenario file size:', escenario.blob.size, 'bytes');
    }

    // Add productos (up to 4 files)
    if (body.productos && body.productos.length > 0) {
      body.productos.slice(0, 4).forEach((producto, i) => {
        const prod = base64ToBlob(producto);
        formData.append(`producto_${i + 1}`, prod.blob, `producto_${i + 1}.${prod.extension}`);
        console.log(`Producto ${i + 1} file size:`, prod.blob.size, 'bytes');
      });
    }

    // Add text data
    formData.append('descripcion', body.descripcion);
    formData.append('dimImagen1', body.dimImagen1);
    formData.append('dimImagen2', body.dimImagen2);
    formData.append('dimImagen3', body.dimImagen3);

    // Send to n8n webhook (no CORS because server-to-server)
    const response = await fetch(webhookUrl, {
      method: 'POST',
      body: formData,
      // Don't set Content-Type header - fetch will set it automatically with boundary
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Webhook error:', errorText);
      throw new Error(`Webhook failed: ${response.status} - ${errorText}`);
    }

    // Leer respuesta como texto primero para manejar respuestas vacías
    const responseText = await response.text();
    console.log('Webhook response (raw):', responseText);
    console.log('=== End API Generate Request ===');

    // Si la respuesta está vacía, devolver éxito básico
    if (!responseText || responseText.trim() === '') {
      console.log('Webhook returned empty response - workflow may still be processing');
      return NextResponse.json({
        success: true,
        message: 'Petición enviada correctamente. El workflow está procesando.'
      });
    }

    // Intentar parsear como JSON
    try {
      const data = JSON.parse(responseText);
      return NextResponse.json(data);
    } catch {
      // Si no es JSON válido, devolver el texto como mensaje
      console.log('Response is not JSON, returning as message');
      return NextResponse.json({
        success: true,
        message: responseText
      });
    }

  } catch (error) {
    console.error('Error in generate API:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
