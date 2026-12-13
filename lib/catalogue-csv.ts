export const catalogueColumns=['name','category','price','size','stock','description'] as const;

export function readCatalogueCsv(source: string): string[][] {
  const text=source.replace(/^\uFEFF/,'');
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(text)) throw new Error('Invalid CSV text.');
  const rows:string[][]=[];
  let row:string[]=[];
  let cell='';
  let quoted=false;
  let closed=false;
  function endCell() {
    if(row.length>=catalogueColumns.length||cell.length>7000) throw new Error('Invalid CSV column.');
    row.push(cell); cell=''; closed=false;
  }
  function endRow() {
    endCell();
    if (row.some(Boolean)) {
      if(rows.length>=201) throw new Error('Import up to 200 products per file.');
      rows.push(row);
    }
    row=[];
  }
  for (let i=0;i<text.length;i++) {
    const char=text[i];
    if (quoted) {
      if (char==='"'&&text[i+1]==='"') { cell+='"'; i++; }
      else if (char==='"') { quoted=false; closed=true; }
      else cell+=char;
    } else if (char===',') endCell();
    else if (char==='\r'||char==='\n') { endRow(); if (char==='\r'&&text[i+1]==='\n') i++; }
    else if (closed) throw new Error('Unexpected text after a quoted CSV value.');
    else if (char==='"') {
      if (cell) throw new Error('Use doubled quotation marks inside a quoted CSV value.');
      quoted=true;
    } else cell+=char;
  }
  if (quoted) throw new Error('A quoted CSV value is missing its closing quotation mark.');
  endRow();
  return rows;
}

export function encodeCsv(rows:(string|number)[][]):string {
  return '\uFEFF'+rows.map(row=>row.map(value=>{
    const text=String(value);
    const safe=typeof value==='string'&&/^\s*[=+\-@\t\r]/.test(text) ? "'"+text : text;
    return '"'+safe.replaceAll('"','""')+'"';
  }).join(',')).join('\r\n')+'\r\n';
}
