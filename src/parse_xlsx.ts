import readExcelFile from 'read-excel-file/node';

async function findInSheet() {
  const sheets = await readExcelFile('sheet.xlsx');
  const worksheet = sheets.find(sheet => sheet.sheet === 'Full Ingredient Table');
  if (!worksheet) return;
  const rows = worksheet.data;
  
  rows.forEach((row, i) => {
    if (!row[2]) return;
    const name = String(row[2]);
    if (name.toLowerCase().includes('copper') || name.toLowerCase().includes('salicylic') || name.toLowerCase().includes('acid')) {
      console.log(`Row ${i}: "${name}"`);
    }
  });
}

findInSheet().catch(console.error);








