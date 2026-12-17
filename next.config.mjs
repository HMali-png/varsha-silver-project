const privateHeaders = [
  {key:'Cache-Control',value:'private, no-store'},
  {key:'X-Robots-Tag',value:'noindex, nofollow'}
];
const noReferrerHeaders = [...privateHeaders,{key:'Referrer-Policy',value:'no-referrer'}];
const securityHeaders = [
  {key:'X-Content-Type-Options',value:'nosniff'},
  {key:'X-Frame-Options',value:'DENY'},
  {key:'Content-Security-Policy',value:"base-uri 'self'; frame-ancestors 'none'; object-src 'none'; form-action 'self'"},
  {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
  {key:'Permissions-Policy',value:'microphone=(), geolocation=(), payment=()'}
];
export default {
  poweredByHeader:false,
  async redirects() {
    if (process.env.VERCEL_ENV !== 'production') return [];
    return [{
      source: '/:path*',
      destination: 'https://varshasilver-production.up.railway.app/:path*',
      permanent: false
    }];
  },
  serverExternalPackages:['pdfkit'],
  async headers() {
    return [
      {source:'/:path*',headers:securityHeaders},
      // Native form POSTs from a no-referrer document send Origin: null.
      {source:'/admin/:path*',headers:[...privateHeaders,{key:'Referrer-Policy',value:'same-origin'}]},
      {source:'/api/admin/:path*',headers:noReferrerHeaders},
      {source:'/order-confirmation/:path*',headers:noReferrerHeaders},
      {source:'/api/receipt/:path*',headers:noReferrerHeaders}
    ];
  }
};
