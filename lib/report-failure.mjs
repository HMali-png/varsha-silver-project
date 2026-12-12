// Only fixed categories. Never include a request, URL, cookie, message or stack.
export function reportFailure(kind) {
  const category=['render','route','action','proxy','save'].includes(kind)?kind:'unknown';
  console.error(JSON.stringify({event:'shop_failure',category,at:new Date().toISOString()}));
}
