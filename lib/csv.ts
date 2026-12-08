export function escapeCsv(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  
  let str = String(value);
  
  // 1. Prevent Formula Injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = "'" + str; // Prefix with a single quote to force Excel to treat it as text
  }
  
  // 2. Escape double quotes by doubling them
  str = str.replace(/"/g, '""');
  
  // 3. Wrap in quotes if it contains a comma, newline, or quote
  if (str.includes(",") || str.includes("\n") || str.includes('"')) {
    str = `"${str}"`;
  }
  
  return str;
}

export function generateCsv(headers: string[], rows: (string | number | null | undefined)[][]): string {
  const headerLine = headers.map(escapeCsv).join(",");
  const rowLines = rows.map(row => row.map(escapeCsv).join(",")).join("\n");
  return `${headerLine}\n${rowLines}`;
}