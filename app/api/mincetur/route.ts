// app/api/mincetur/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Obtener los parámetros de la query
    const searchParams = request.nextUrl.searchParams;
    const startDate = searchParams.get('start_date') || '2012-01-01';
    const endDate = searchParams.get('end_date') || '2026-01-20';
    const terms = searchParams.get('terms') || '';
    const order = searchParams.get('order') || 'publication_asc';
    const perPage = searchParams.get('per_page') || '25';

    // Construir la URL de gob.pe
    const url = new URL('https://www.gob.pe/institucion/mincetur/colecciones/843-certificacion-ambiental-resoluciones-directorales-emitidas');
    url.searchParams.set('filter[start_date]', startDate);
    url.searchParams.set('filter[end_date]', endDate);
    url.searchParams.set('filter[terms]', terms);
    url.searchParams.set('filter[order]', order);
    url.searchParams.set('filter[per_page]', perPage);

    // Hacer la petición al servidor de gob.pe
    const response = await fetch(url.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();

    // Devolver el HTML con los headers CORS correctos
    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  } catch (error) {
    console.error('Error en el proxy:', error);
    return NextResponse.json(
      { error: 'Error al obtener datos de MINCETUR' },
      { status: 500 }
    );
  }
}

// Manejar preflight requests
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}