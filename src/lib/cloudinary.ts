const CLOUD_NAME = 'qqfx65pe';
const UPLOAD_PRESET = 'neissr_uploads';
export type ResourceType = 'image' | 'raw' | 'auto' | 'video';
export const DOCUMENT_ACCEPT = 'application/pdf,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx';
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';
export const VIDEO_ACCEPT = 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov';
export function getResourceType(file: File): 'image' | 'raw' | 'video' {
  if (file.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(file.name)) return 'video';
  if (file.type.startsWith('image/') || /\.(pdf|jpg|jpeg|png|webp|gif)$/i.test(file.name) || file.type === 'application/pdf') return 'image';
  return 'raw';
}
// Conservative default for the existing account; the provider may enforce a lower limit.
export function uploadLimitMB(file: File): number { return getResourceType(file) === 'video' ? 100 : 10; }
export function matchesAccept(file: File, accept: string): boolean {
  const extensions: Record<string,string> = {'application/pdf':'pdf','image/jpeg':'jpe?g','image/png':'png','image/webp':'webp','image/gif':'gif','video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov'};
  return accept.split(',').map(x=>x.trim().toLowerCase()).some(t => t.startsWith('.') ? file.name.toLowerCase().endsWith(t) : t.endsWith('/*') ? file.type.startsWith(t.slice(0,-1)) : t === file.type.toLowerCase() || (!file.type && extensions[t] && new RegExp('\\.('+extensions[t]+')$','i').test(file.name)));
}
export async function uploadToCloudinary(file: File, resourceType: ResourceType = 'auto', onProgress?: (percent: number) => void): Promise<string> {
  if (!file.size) throw new Error('The selected file is empty.');
  if (/\.(svg|html?|js|exe|bat|cmd|ps1|zip)$/i.test(file.name)) throw new Error('This file type is not supported for public website uploads.');
  const limit = uploadLimitMB(file);
  if (file.size > limit * 1024 * 1024) throw new Error('File exceeds the configured '+limit+' MB limit. Compress it or confirm a higher storage allowance.');
  const effectiveType = resourceType === 'auto' ? getResourceType(file) : resourceType;
  const form = new FormData(); form.append('file',file); form.append('upload_preset',UPLOAD_PRESET);
  return new Promise((resolve,reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST','https://api.cloudinary.com/v1_1/'+CLOUD_NAME+'/'+effectiveType+'/upload');
    xhr.timeout = 15 * 60 * 1000;
    xhr.upload.onprogress = e => { if(e.lengthComputable) onProgress?.(Math.min(99, Math.round(e.loaded/e.total*100))); };
    xhr.onerror = () => reject(new Error('Network error while uploading. Please retry.'));
    xhr.ontimeout = () => reject(new Error('Upload timed out. Please retry.'));
    xhr.onabort = () => reject(new Error('Upload cancelled.'));
    xhr.onload = () => {
      let data: any; try { data = JSON.parse(xhr.responseText); } catch { reject(new Error('Storage returned an invalid response.')); return; }
      if(xhr.status < 200 || xhr.status >= 300 || typeof data.secure_url !== 'string' || !data.secure_url.startsWith('https://')) { reject(new Error(data?.error?.message || 'Storage rejected the upload. Check the account limits and upload preset.')); return; }
      onProgress?.(100); resolve(data.secure_url);
    };
    xhr.send(form);
  });
}
export function toDownloadUrl(url: string, filename?: string): string {
  if (!url || !url.includes('/upload/')) return url;
  const flag = filename ? `fl_attachment:${encodeURIComponent(filename)}` : 'fl_attachment';
  // Only inject if not already present
  if (url.includes('fl_attachment')) return url;
  return url.replace('/upload/', `/upload/${flag}/`);
}
