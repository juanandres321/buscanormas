'use client'

import React, { useState } from 'react';
import { Search, Calendar, FileText, ExternalLink, Filter } from 'lucide-react';

interface Document {
  fecha: string;
  titulo: string;
  url: string;
  urlCompleta: string;
  descripcion: string;
  formato: string;
}

interface ParseResult {
  totalResults: number;
  documents: Document[];
}

export default function MinceturViewer() {
  const [searchTerm, setSearchTerm] = useState('APRUEBA LA DIA DEL PROYECTO "HOTEL JAVIER PRADO"');
  const [startDate, setStartDate] = useState('2012-01-01');
  const [endDate, setEndDate] = useState('2026-01-20');
  const [results, setResults] = useState<Document[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const parseMinceturResponse = (response: string): ParseResult => {
    const result: ParseResult = {
      totalResults: 0,
      documents: []
    };

    try {
      // Parsear directamente el HTML completo que devuelve la página
      const parser = new DOMParser();
      const doc = parser.parseFromString(response, 'text/html');

      // Extraer número de resultados
      const countElement = doc.querySelector('.js-official-documents-search-count');
      if (countElement) {
        const countMatch = countElement.textContent?.match(/(\d+)\s+resultados?/i);
        if (countMatch) {
          result.totalResults = parseInt(countMatch[1]);
        }
      }

      // Buscar las tarjetas de documentos directamente en el HTML
      const resultsContainer = doc.querySelector('.js-official-documents-search-results');
      
      if (resultsContainer) {
        const cards = resultsContainer.querySelectorAll('.col-md-6');
        
        cards.forEach(card => {
          const dateElement = card.querySelector('.border-b.border-gray-700');
          const linkElement = card.querySelector('a');
          const formatElement = card.querySelector('.mt-3');
          
          // Extraer la descripción que está entre el link y el formato
          let descripcion = '';
          if (linkElement) {
            // Obtener todos los nodos de texto después del link
            let currentNode = linkElement.nextSibling;
            while (currentNode && currentNode !== formatElement) {
              if (currentNode.nodeType === Node.TEXT_NODE) {
                descripcion += currentNode.textContent || '';
              }
              currentNode = currentNode.nextSibling;
            }
            descripcion = descripcion.trim();
          }

          const document: Document = {
            fecha: dateElement?.textContent?.trim() || '',
            titulo: linkElement?.textContent?.trim() || '',
            url: linkElement?.getAttribute('href') || '',
            urlCompleta: linkElement?.getAttribute('href') 
              ? `https://www.gob.pe${linkElement.getAttribute('href')}`
              : '',
            descripcion: descripcion,
            formato: formatElement?.textContent?.trim() || ''
          };

          if (document.titulo || document.fecha) {
            result.documents.push(document);
          }
        });
      }
    } catch (error) {
      console.error('Error parseando respuesta:', error);
    }

    return result;
  };

  const handleSearch = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Usar la API route local en lugar de llamar directamente a gob.pe
      const url = `/api/mincetur?start_date=${startDate}&end_date=${endDate}&terms=${encodeURIComponent(searchTerm)}&order=${encodeURIComponent('publication_asc')}&per_page=25`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Error al obtener los datos');
      }
      
      const text = await response.text();
      
      // Debug: Mostrar los primeros caracteres de la respuesta
      console.log('Primeros 500 caracteres:', text.substring(0, 500));
      console.log('Longitud total:', text.length);
      
      const parsed = parseMinceturResponse(text);
      
      console.log('Total encontrado:', parsed.totalResults);
      console.log('Documentos parseados:', parsed.documents.length);
      console.log('Documentos:', parsed.documents);
      
      setResults(parsed.documents);
      setTotalResults(parsed.totalResults);
      
      if (parsed.documents.length === 0) {
        setError('No se encontraron resultados. Revisa la consola del navegador para más detalles.');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError('Error al realizar la búsqueda: ' + errorMessage);
      console.error('Error completo:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-800">
              Buscador MINCETUR
            </h1>
          </div>
          <p className="text-gray-600">
            Certificación Ambiental - Resoluciones Directorales Emitidas
          </p>
        </div>

        {/* Search Panel */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Fecha Inicio
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Fecha Fin
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Search className="w-4 h-4 inline mr-1" />
              Términos de búsqueda
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ingrese términos de búsqueda..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>

          <button
            onClick={handleSearch}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Buscando...
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                Buscar
              </>
            )}
          </button>
        </div>

        {/* Results Count */}
        {totalResults > 0 && (
          <div className="bg-indigo-50 border-l-4 border-indigo-600 p-4 mb-6 rounded">
            <p className="text-indigo-800 font-medium">
              {totalResults} {totalResults === 1 ? 'resultado encontrado' : 'resultados encontrados'}
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-600 p-4 mb-6 rounded">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Results */}
        <div className="grid grid-cols-1 gap-6">
          {results.map((doc, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden"
            >
              <div className="p-6">
                {/* Date */}
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-3 pb-3 border-b border-gray-200">
                  <Calendar className="w-4 h-4" />
                  {doc.fecha}
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  {doc.titulo}
                </h3>

                {/* Description */}
                {doc.descripcion && (
                  <p className="text-gray-700 mb-4">
                    {doc.descripcion}
                  </p>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                  <span className="text-sm text-gray-500 flex items-center gap-1">
                    <FileText className="w-4 h-4" />
                    {doc.formato}
                  </span>
                  
                  <a
                    href={doc.urlCompleta}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
                  >
                    Ver documento
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {!loading && results.length === 0 && !error && (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <Filter className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              No hay resultados
            </h3>
            <p className="text-gray-500">
              Realiza una búsqueda para ver los documentos
            </p>
          </div>
        )}
      </div>
    </div>
  );
}