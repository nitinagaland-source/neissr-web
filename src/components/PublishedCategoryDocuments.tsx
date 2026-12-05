import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { collection,getDocs,doc,getDoc } from 'firebase/firestore';
import { db,isFirebaseConfigured } from '../lib/firebase';
import { FileText,ExternalLink } from 'lucide-react';
export default function PublishedCategoryDocuments({category,children}:{category:string;children?:React.ReactNode}) {
  const official=useQuery({queryKey:['category-public-documents',category],queryFn:async()=>{if(!isFirebaseConfigured)return [];const s=await getDocs(collection(db,'documents'));return s.docs.map(d=>({id:d.id,...d.data()} as any)).filter(d=>d.category===category&&(d.status==='published'||!d.status)&&d.fileUrl).map(d=>({title:d.title,url:d.fileUrl}));}});
  const iqac=useQuery({queryKey:['category-iqac-documents',category],queryFn:async()=>{if(!isFirebaseConfigured)return [];const s=await getDoc(doc(db,'iqac_sections',category));const blocks=s.data()?.blocks;return Array.isArray(blocks)?blocks.flatMap((b:any)=>(Array.isArray(b.items)?b.items:[]).filter((i:any)=>i.url).map((i:any)=>({title:i.name,url:i.url}))):[];}});
  const combined: {title:string;url:string}[] = [...(official.data||[]),...(iqac.data||[])];
  const entries=Array.from(new Map<string,{title:string;url:string}>(combined.filter(i=>typeof i.url==='string'&&/^https?:\/\//i.test(i.url)).map(i=>[i.url,i])).values());
  if(official.isLoading||iqac.isLoading)return <p className="text-sm text-neutral-500">Loading documents…</p>;
  if(!entries.length){if(official.isError||iqac.isError)return <p className="text-sm text-neutral-600">Documents could not be loaded. Please retry later.</p>;return <>{children}</>;}
  return <div className="space-y-3 w-full"><h3 className="font-serif font-bold text-lg text-neutral-900">Published documents</h3>{entries.map(i=><a key={i.url} href={i.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 border border-neutral-200 bg-[#FAF9F7] hover:border-[#003DA5] rounded-xl p-4"><FileText className="w-5 h-5 text-[#C8102E] shrink-0"/><span className="flex-1 text-sm font-semibold text-neutral-800">{i.title||'Document'}</span><ExternalLink className="w-4 h-4 text-[#003DA5]"/></a>)}</div>;
}
