import Papa from 'papaparse';

export interface CSVParseResult<T> {
  data: T[];
  errors: string[];
}

export function parseCSV<T>(file: File, expectedHeaders: string[]): Promise<CSVParseResult<T>> {
  return new Promise((resolve) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const errors: string[] = [];
        const data: T[] = [];

        // Check if all expected headers are present
        const headers = Object.keys(results.data[0] || {});
        const missingHeaders = expectedHeaders.filter(h => !headers.includes(h));
        
        if (missingHeaders.length > 0) {
          errors.push(`Missing required columns: ${missingHeaders.join(', ')}`);
        }

        // Process each row
        results.data.forEach((row: any, index: number) => {
          try {
            // Basic validation - check if required fields have values
            const hasRequiredData = expectedHeaders.some(header => row[header] && row[header].trim());
            
            if (hasRequiredData) {
              data.push(row as T);
            } else {
              errors.push(`Row ${index + 1}: Missing required data`);
            }
          } catch (error) {
            errors.push(`Row ${index + 1}: ${error instanceof Error ? error.message : 'Invalid data'}`);
          }
        });

        resolve({ data, errors });
      },
      error: (error) => {
        resolve({ data: [], errors: [error.message] });
      }
    });
  });
}

export function exportToCSV<T extends Record<string, any>>(
  data: T[],
  filename: string,
  headers?: { key: keyof T; label: string }[]
) {
  let csvData = data;
  
  // If headers are provided, map the data to use header labels
  if (headers) {
    csvData = data.map(row => {
      const mappedRow: any = {};
      headers.forEach(({ key, label }) => {
        mappedRow[label] = row[key];
      });
      return mappedRow;
    });
  }

  const csv = Papa.unparse(csvData);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export const STUDENT_CSV_HEADERS = [
  'firstName',
  'lastName',
  'email',
  'studentId',
  'departmentId',
  'year',
  'semester',
  'phone',
  'address',
  'guardianName',
  'guardianPhone'
];

export const FACULTY_CSV_HEADERS = [
  'firstName',
  'lastName',
  'email',
  'employeeId',
  'departmentId',
  'designation',
  'qualification',
  'experience',
  'phone',
  'address',
  'salary'
];

export const COURSE_CSV_HEADERS = [
  'courseCode',
  'name',
  'description',
  'credits',
  'departmentId',
  'semester',
  'year'
];

export const BOOK_CSV_HEADERS = [
  'isbn',
  'title',
  'author',
  'publisher',
  'category',
  'totalCopies',
  'location',
  'publicationYear'
];
