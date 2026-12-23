/** Formata um número como moeda brasileira: 1234.5 -> "R$ 1.234,50". */
export function formatBRL(value?: number | null): string {
  const n = Number(value) || 0;
  return `R$ ${n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Igual a formatBRL, mas valores negativos aparecem como "- R$ 10,00". */
export function formatSignedBRL(value?: number | null): string {
  const n = Number(value) || 0;
  return n < 0 ? `- ${formatBRL(Math.abs(n))}` : formatBRL(n);
}
