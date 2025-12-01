import { Revenue } from './definitions';

export const formatCurrency = (amount: number | string) => {
  const value = Number(amount) || 0;

  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// utils/dates.ts
export const formatDateToLocal = (
  input: unknown,
  locale: string = 'es-ES'
): string => {
  if (input === null || input === undefined || input === '') return '';

  let year: number | null = null;
  let month: number | null = null; // 1..12
  let day: number | null = null;

  // 1) Si viene como string "YYYY-MM-DD" (caso Postgres DATE)
  if (typeof input === 'string') {
    const s = input.trim();

    // a) Formato exacto YYYY-MM-DD
    const isoDateMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoDateMatch) {
      year = Number(isoDateMatch[1]);
      month = Number(isoDateMatch[2]);
      day = Number(isoDateMatch[3]);
    } else {
      // b) Si viene como ISO "YYYY-MM-DDTHH:MM:SSZ" o con offset, parsear y tomar UTC Y/M/D
      const parsed = new Date(s);
      if (!isNaN(parsed.getTime())) {
        year = parsed.getUTCFullYear();
        month = parsed.getUTCMonth() + 1;
        day = parsed.getUTCDate();
      } else {
        // fallback: intentar separar por / o otros formatos comunes
        const alt = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
        if (alt) {
          year = Number(alt[1]);
          month = Number(alt[2]);
          day = Number(alt[3]);
        }
      }
    }
  }
  // 2) Si viene como objeto Date (posible salida del driver)
  else if (input instanceof Date) {
    // Usar componentes UTC para evitar shifts introducidos por el driver
    year = input.getUTCFullYear();
    month = input.getUTCMonth() + 1;
    day = input.getUTCDate();
  }
  // 3) Si es number (timestamp ms)
  else if (typeof input === 'number') {
    const parsed = new Date(input);
    if (!isNaN(parsed.getTime())) {
      year = parsed.getUTCFullYear();
      month = parsed.getUTCMonth() + 1;
      day = parsed.getUTCDate();
    }
  }

  // Si no pudimos extraer, devolver el input tal cual (safe fallback)
  if (!year || !month || !day) {
    // si es string, devolverlo; si no, cadena vacía
    return typeof input === 'string' ? input : '';
  }

  // Construir fecha local usando Y/M/D (esto evita shift de zona horaria)
  const safeLocalDate = new Date(year, month - 1, day);

  return safeLocalDate.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const generateYAxis = (revenue: { day: string; revenue: number }[], step = 10000) => {
  // Si no hay datos, devolvemos un eje mínimo
  if (!revenue || revenue.length === 0) {
    return { yAxisLabels: ['$0K'], topLabel: 0 };
  }

  const highest = Math.max(...revenue.map((r) => r.revenue));
  const topLabel = Math.ceil(highest / step) * step;

  const yAxisLabels: string[] = [];
  for (let v = topLabel; v >= 0; v -= step) {
    yAxisLabels.push(`$${v / 1000}K`);
  }

  return { yAxisLabels, topLabel };
};

export const generatePagination = (currentPage: number, totalPages: number) => {
  // If the total number of pages is 7 or less,
  // display all pages without any ellipsis.
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  // If the current page is among the first 3 pages,
  // show the first 3, an ellipsis, and the last 2 pages.
  if (currentPage <= 3) {
    return [1, 2, 3, '...', totalPages - 1, totalPages];
  }

  // If the current page is among the last 3 pages,
  // show the first 2, an ellipsis, and the last 3 pages.
  if (currentPage >= totalPages - 2) {
    return [1, 2, '...', totalPages - 2, totalPages - 1, totalPages];
  }

  // If the current page is somewhere in the middle,
  // show the first page, an ellipsis, the current page and its neighbors,
  // another ellipsis, and the last page.
  return [
    1,
    '...',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    '...',
    totalPages,
  ];
};
