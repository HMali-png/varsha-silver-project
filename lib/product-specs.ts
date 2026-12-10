export const publicSpecFields = {
  subcategory:'Subcategory', design:'Design', color:'Colour', finish:'Finish',
  certificate:'Certificate reference', specifications:'Additional specifications'
} as const;

export type ProductSpecs = Partial<Record<keyof typeof publicSpecFields,string>> & {
  barcode?:string; lengthMm?:number; widthMm?:number; stoneMg?:number;
};

export function readSpecs(value:unknown):ProductSpecs {
  if (typeof value!=='string') return {};
  const parsed:unknown=JSON.parse(value);
  return parsed&&typeof parsed==='object'&&!Array.isArray(parsed) ? parsed as ProductSpecs : {};
}
