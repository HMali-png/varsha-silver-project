const privateHeaders = [
  {key:'Cache-Control',value:'private, no-store'},
  {key:'X-Robots-Tag',value:'noindex, nofollow'}
];
const noReferrerHeaders = [...privateHeaders,{key:'Referrer-Policy',value:'no-referrer'}];
export default {
  poweredByHeader:false,
  async headers() {
    return [
      // Native form POSTs from a no-referrer document send Origin: null.
      {source:'/admin/:path*',headers:[...privateHeaders,{key:'Referrer-Policy',value:'same-origin'}]},
      {source:'/api/admin/:path*',headers:noReferrerHeaders},
      {source:'/order-confirmation/:path*',headers:noReferrerHeaders},
      {source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'X-Frame-Options',value:'DENY'}]}
    ];
  }
};
