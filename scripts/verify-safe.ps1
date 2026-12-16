param([Parameter(Mandatory=$true)][string]$Folder)
$ErrorActionPreference='Stop'
$env:DEST=(Resolve-Path -LiteralPath $Folder).Path
Add-Type -AssemblyName System.Security
$env:BACKUPKEY=[Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes("$env:DEST\key.dpapi"),$null,'CurrentUser'))

try{
@'
const c=require('crypto'),fs=require('fs'),p=process.env.DEST+'/',key=Buffer.from(process.env.BACKUPKEY,'base64');

const meta=fs.readFileSync(p+'gold.tar.aes.meta'),d=c.createDecipheriv('aes-256-gcm',key,meta.subarray(0,12));d.setAuthTag(meta.subarray(12))
const cp=require('child_process'),pipeline=require('stream/promises').pipeline
const child=cp.spawn('tar.exe',['-tf','-'],{stdio:['pipe','ignore','inherit']})
child.on('close',code=>{if(code!==0)process.exitCode=1})
pipeline(fs.createReadStream(p+'gold.tar.aes'),d,child.stdin).catch(()=>{process.exitCode=1})
if(fs.existsSync(p+'fixture.enc')){
const dec=(k,i,t,b)=>{const d=c.createDecipheriv('aes-256-gcm',k,i);d.setAuthTag(t);return Buffer.concat([d.update(b),d.final()])};
const a=fs.readFileSync(p+'private.enc'),priv=dec(key,Buffer.alloc(12),a.subarray(-16),a.subarray(0,-16));
const f=fs.readFileSync(p+'fixture.enc'),k=c.privateDecrypt({key:priv,type:'pkcs8',format:'der'},f.subarray(0,256));
const tar=dec(k,f.subarray(256,268),f.subarray(268,284),f.subarray(284));
cp.execFileSync('tar.exe',['-tf','-'],{input:tar})
}
'@ | node
if($LASTEXITCODE){throw 'નકલની ચકાસણી નિષ્ફળ ગઈ.'}
Write-Output 'નકલ વાંચી શકાય છે.'
}finally{Remove-Item Env:BACKUPKEY}
