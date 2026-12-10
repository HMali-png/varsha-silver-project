import type { ReactNode } from 'react';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './style.css';

export const metadata = {title:'Varsha Silver | Silver Jewellery in Nikol, Ahmedabad',description:'Explore Varsha Silver jewellery and visit our Nikol showroom.',icons:{icon:{url:'/varsha-logo.webp',type:'image/webp'}}};
export default function Layout({children}:{children:ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
