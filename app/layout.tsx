import type { ReactNode } from 'react';
import './style.css';

export const metadata = {title:'Varsha Silver | Silver Jewellery in Nikol, Ahmedabad',description:'Explore Varsha Silver jewellery and visit our Nikol showroom.',icons:{icon:{url:'/favicon.png',type:'image/png'},apple:'/apple-touch-icon.png'}};
export default function Layout({children}:{children:ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
