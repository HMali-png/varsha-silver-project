import { strToU8, unzipSync, zipSync } from 'fflate';
import { SaxesParser } from 'saxes';

type Cell = string | number;
const spreadsheet = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const relationships = 'http://schemas.openxmlformats.org/package/2006/relationships';
const office = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

function escapeXml(value:string) {
  return value.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'').replace(/[&<>"']/g,char=>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]!));
}
function column(index:number) {
  let result='';
  for (let value=index+1;value;value=Math.floor((value-1)/26)) result=String.fromCharCode(65+(value-1)%26)+result;
  return result;
}

export function makeWorkbook(sheets:{name:string; rows:Cell[][]}[]) {
  const files:Record<string,Uint8Array>={};
  const put=(path:string,content:string)=>{files[path]=strToU8(declaration+content);};
  put('[Content_Types].xml',`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
  put('_rels/.rels',`<Relationships xmlns="${relationships}"><Relationship Id="rId1" Type="${office}/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  put('xl/workbook.xml',`<workbook xmlns="${spreadsheet}" xmlns:r="${office}"><sheets>${sheets.map(({name},i)=>`<sheet name="${escapeXml(name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`);
  put('xl/_rels/workbook.xml.rels',`<Relationships xmlns="${relationships}">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${office}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}</Relationships>`);
  sheets.forEach(({rows},i)=>{
    const data=rows.map((row,r)=>`<row r="${r+1}">${row.map((value,c)=>{
      const id=column(c)+String(r+1);
      return typeof value==='number'&&Number.isFinite(value) ? `<c r="${id}"><v>${value}</v></c>` :
        `<c r="${id}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(String(value))}</t></is></c>`;
    }).join('')}</row>`).join('');
    put(`xl/worksheets/sheet${i+1}.xml`,`<worksheet xmlns="${spreadsheet}"><sheetData>${data}</sheetData></worksheet>`);
  });
  return zipSync(files);
}

function parser() {
  const result=new SaxesParser();
  result.on('doctype',()=>{throw new Error('Workbook declarations are not allowed.');});
  return result;
}

export function readWorkbook(input:Uint8Array):string[][] {
  if (input.length>500_000) throw new Error('Choose a workbook under 500 KB.');
  const allowed=new Set(['xl/worksheets/sheet1.xml','xl/sharedStrings.xml']);
  const included=new Map<string,number>();
  const parts=unzipSync(input,{filter:entry=>{
    if (!allowed.has(entry.name)) return false;
    if (included.has(entry.name)||entry.originalSize>2_000_000) throw new Error('The workbook is too large.');
    included.set(entry.name,entry.originalSize);
    return true;
  }});
  const sheet=parts['xl/worksheets/sheet1.xml'];
  if (!sheet) throw new Error('Use the first worksheet of the import template.');
  for(const [path,size] of included)
    if(parts[path]?.length!==size) throw new Error('Invalid workbook size.');
  const decoder=new TextDecoder('utf-8',{fatal:true});
  const strings:string[]=[];
  if (parts['xl/sharedStrings.xml']) {
    let value='';
    let inText=false;
    const shared=parser();
    shared.on('opentag',tag=>{
      const name=tag.name.split(':').at(-1);
      if (name==='si') value='';
      if (name==='t') inText=true;
    });
    shared.on('text',text=>{if(inText) value+=text;});
    shared.on('cdata',text=>{if(inText) value+=text;});
    shared.on('closetag',tag=>{
      const name=tag.name.split(':').at(-1);
      if (name==='t') inText=false;
      if (name==='si') {
        if (strings.length>=5000 || value.length>7000) throw new Error('The workbook contains too much text.');
        strings.push(value);
      }
    });
    shared.write(decoder.decode(parts['xl/sharedStrings.xml'])).close();
  }
  const rows:string[][]=[];
  let row:string[]|null=null;
  let cell:{index:number; type:string; value:string; hasValue:boolean}|null=null;
  let rowNumber=0;
  let previousRow=0;
  let capture=false;
  const worksheet=parser();
  worksheet.on('opentag',tag=>{
    const name=tag.name.split(':').at(-1);
    if (name==='row') {
      if(row) throw new Error('Nested worksheet rows are invalid.');
      rowNumber=tag.attributes.r===undefined?0:Number(tag.attributes.r);
      if(tag.attributes.r!==undefined&&(!Number.isSafeInteger(rowNumber)||rowNumber<=previousRow))
        throw new Error('Invalid worksheet row number.');
      row=[];
    }
    if (name==='f') throw new Error('Replace formulas with their values before importing.');
    if (name==='c') {
      if(!row||cell) throw new Error('Invalid worksheet cell.');
      const match=/^([A-F])([1-9]\d{0,6})$/.exec(tag.attributes.r||'');
      if (!match) throw new Error('Use only columns A to F in the first worksheet.');
      rowNumber ||= Number(match[2]);
      if(rowNumber!==Number(match[2])||rowNumber<=previousRow) throw new Error('Cell and row do not match.');
      const index=match[1].charCodeAt(0)-65;
      if (row[index]!==undefined) throw new Error('The worksheet has duplicate cells.');
      cell={index,type:tag.attributes.t||'n',value:'',hasValue:false};
    }
    if (cell&&(name==='t'||name==='v')) {
      if(capture || (name==='v' && cell.hasValue) || (name==='t')!==(cell.type==='inlineStr'))
        throw new Error('Ambiguous worksheet value.');
      cell.hasValue=true;
      capture=true;
    }
  });
  worksheet.on('text',text=>{if(cell&&capture) cell.value+=text;});
  worksheet.on('cdata',text=>{if(cell&&capture) cell.value+=text;});
  worksheet.on('closetag',tag=>{
    const name=tag.name.split(':').at(-1);
    if (name==='t'||name==='v') capture=false;
    if (name==='c' && cell && row) {
      if (!['n','s','inlineStr','str'].includes(cell.type)) throw new Error('Only text and numeric values are allowed.');
      if(cell.type==='s'&&!/^\d+$/.test(cell.value)) throw new Error('Invalid shared string reference.');
      const value=cell.type==='s' ? strings[Number(cell.value)] : cell.value;
      if (value===undefined || value.length>7000) throw new Error('Invalid or oversized cell.');
      row[cell.index]=value;
      cell=null;
    }
    if (name==='row'&&row) {
      if(rowNumber) previousRow=rowNumber;
      if (row.some(Boolean)) {
        if (rows.length>=201) throw new Error('Import up to 200 products per workbook.');
        rows.push(Array.from({length:6},(_,index)=>row?.[index]??''));
      }
      row=null;
    }
  });
  worksheet.write(decoder.decode(sheet)).close();
  return rows;
}
