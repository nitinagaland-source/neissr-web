import React, { useRef, useState } from 'react';
import { uploadToCloudinary, uploadLimitMB, matchesAccept } from '../../lib/cloudinary';
import { toast } from 'sonner';
import { Upload, FileText, X, Link2, Loader2 } from 'lucide-react';
interface FileUploaderProps {
  label: string; accept: string; maxSizeMB: number; storagePath: string; currentUrl?: string;
  onUploadComplete: (url: string, fileName: string, fileSize: string) => void;
  onRemove?: () => void; disabled?: boolean; hint?: string;
}
export default function FileUploader({label,accept,maxSizeMB,currentUrl,onUploadComplete,onRemove,disabled=false,hint}: FileUploaderProps) {
  const inputRef=useRef<HTMLInputElement>(null); const busy=useRef(false);
  const [progress,setProgress]=useState<number|null>(null); const [error,setError]=useState('');
  const [dragging,setDragging]=useState(false); const [linkMode,setLinkMode]=useState(false); const [linkUrl,setLinkUrl]=useState('');
  const [selected,setSelected]=useState<File|null>(null);
  const uploading=progress!==null;
  const formatSize=(n:number)=>n<1048576 ? (n/1024).toFixed(1)+' KB' : (n/1048576).toFixed(1)+' MB';
  const fail=(s:string)=>{setError(s);toast.error(s);};
  const upload=async(file:File)=>{
    if(disabled||busy.current)return;
    setSelected(file);setError('');
    if(!matchesAccept(file,accept)){fail('Unsupported file type. Choose an accepted file.');return;}
    const limit=Math.min(maxSizeMB,uploadLimitMB(file));
    if(file.size>limit*1048576){fail('File exceeds the '+limit+' MB upload limit.');return;}
    busy.current=true;setProgress(0);
    try { const url=await uploadToCloudinary(file,'auto',setProgress); onUploadComplete(url,file.name,formatSize(file.size)); setSelected(null); toast.success('File uploaded. Save or publish this page to apply it.'); }
    catch(e:any){fail(e?.message||'Upload failed.');}
    finally{busy.current=false;setProgress(null);}
  };
  const addLink=()=>{try { const parsed=new URL(linkUrl.trim()); if(!['https:','http:'].includes(parsed.protocol))throw Error(); const m=parsed.href.match(/drive\.google\.com\/file\/d\/([^/]+)/); const url=m?'https://drive.google.com/file/d/'+m[1]+'/view':parsed.href; onUploadComplete(url,parsed.pathname.split('/').pop()||'External link','Link');setLinkMode(false);setLinkUrl('');setError(''); }catch{fail('Enter a valid HTTP or HTTPS URL.');}};
  const imageOnly=accept.split(',').every(t=>t.trim().startsWith('image/'));
  const videoOnly=accept.includes('video/')&&!accept.includes('image/')&&!accept.includes('pdf');
  return <div className="space-y-2">
    <label className="block text-sm font-semibold text-neutral-700">{label}</label>
    <input type="file" ref={inputRef} accept={accept} className="hidden" disabled={disabled||uploading} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void upload(f);}} />
    {currentUrl&&<div className="flex items-center gap-3 p-3 bg-neutral-50 rounded-xl border border-neutral-200">
      {imageOnly?<img src={currentUrl} alt="Current uploaded image" className="w-20 h-20 rounded-lg object-cover"/>:videoOnly?<video src={currentUrl} controls preload="metadata" className="w-40 max-h-28 rounded-lg bg-black"/>:<FileText className="w-8 h-8 text-[#003DA5] shrink-0"/>}
      <a href={currentUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-[#003DA5] font-semibold underline">View current file</a>
      {onRemove&&<button type="button" disabled={disabled||uploading} onClick={onRemove} className="ml-auto flex gap-1 items-center text-xs font-semibold text-red-600"><X className="w-4 h-4"/> Remove</button>}
    </div>}
    <div className={'rounded-xl border-2 border-dashed p-5 text-center transition-colors '+(dragging?'border-blue-500 bg-blue-50':'border-neutral-300 bg-white')} onDragOver={e=>{e.preventDefault();if(!disabled&&!uploading)setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);if(e.dataTransfer.files.length!==1){fail('Choose one file for this field.');return;}void upload(e.dataTransfer.files[0]);}}>
      <Upload className="w-6 h-6 mx-auto text-[#003DA5] mb-2"/>
      <button type="button" disabled={disabled||uploading} onClick={()=>inputRef.current?.click()} className="rounded-lg bg-[#003DA5] text-white text-xs font-semibold px-4 py-2 disabled:opacity-50">{currentUrl?'Replace from File Explorer':'Browse File Explorer'}</button>
      <p className="text-xs text-neutral-500 mt-2">or drag and drop one file here</p>
    </div>
    {uploading&&<div role="status" className="text-xs text-[#003DA5] space-y-1"><div className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin"/>{selected?.name} — {progress===100?'Finishing…':progress+'%'}</div><progress className="w-full" max={100} value={progress??0}/></div>}
    {error&&!uploading&&<div role="alert" className="p-2 bg-red-50 rounded-lg text-xs text-red-700">{error} {selected&&<button type="button" disabled={disabled} onClick={()=>void upload(selected)} className="font-bold underline ml-2">Retry</button>}</div>}
    <button type="button" disabled={disabled||uploading} onClick={()=>setLinkMode(!linkMode)} className="text-xs text-[#003DA5] font-semibold flex items-center gap-1"><Link2 className="w-3.5 h-3.5"/> Use existing web link instead</button>
    {linkMode&&<div className="flex gap-2"><input type="url" value={linkUrl} disabled={uploading||disabled} onChange={e=>setLinkUrl(e.target.value)} placeholder="https://..." className="flex-1 min-w-0 border rounded-lg p-2 text-xs"/><button type="button" disabled={uploading||disabled} onClick={addLink} className="text-xs font-semibold text-[#003DA5]">Add link</button></div>}
    <p className="text-[11px] text-neutral-500">{hint?hint+' ':''}{videoOnly ? 'Video: up to '+Math.min(maxSizeMB,100)+' MB' : 'Images/documents: up to '+Math.min(maxSizeMB,10)+' MB'} (subject to storage limits). Save after upload.</p>
  </div>;
}
