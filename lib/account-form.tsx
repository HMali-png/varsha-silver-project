'use client';

import {useState} from 'react';

export function AccountForm({email,twoFactor}:{email:string,twoFactor:boolean}){
  const [visible,setVisible]=useState(false);
  const type=visible?'text':'password';
  return <form className="panel stack" style={{maxWidth:'36rem'}} method="post" action="/api/admin/account">
    <label>Email<input name="email" type="email" defaultValue={email} required maxLength={254} autoComplete="username"/></label>
    <label>Current password<input name="password" type={type} required maxLength={128} autoComplete="current-password"/></label>
    <p>Leave both new password fields blank to change only your email.</p>
    <label>New password (14–128 characters)<input name="newPassword" type={type} minLength={14} maxLength={128} autoComplete="new-password"/></label>
    <label>Confirm new password<input name="repeatPassword" type={type} minLength={14} maxLength={128} autoComplete="new-password"/></label>
    <button type="button" className="outline" aria-pressed={visible} onClick={()=>setVisible(!visible)}>{visible?'Hide':'Show'} passwords</button>
    {twoFactor&&<label>Fresh authenticator or recovery code<input name="secondFactor" required maxLength={64} autoComplete="one-time-code"/></label>}
    <p>Saving signs you out on all devices. Sign in again with your updated details.</p>
    <button>Save changes</button>
  </form>;
}
