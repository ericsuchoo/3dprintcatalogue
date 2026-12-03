import React, {useEffect, useRef, useState} from 'react';
import {watchImage} from '../lib/image-queue';

type Props = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'|'loading'|'fetchPriority'|'decoding'|'onLoad'|'onError'> & {
  src: string;
  strategy?: 'priority'|'initial'|'native'|'deferred';
  onError?: React.ReactEventHandler<HTMLImageElement>;
};

function ImageInstance({src, strategy='native', className='', onError, ...props}:Props) {
  const deferred = strategy === 'deferred';
  const [admitted,setAdmitted] = useState(!deferred);
  const [nativeFallback,setNativeFallback] = useState(false);
  const [loaded,setLoaded] = useState(false);
  const [failed,setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  const release = useRef<null|(()=>void)>(null);
  useEffect(()=>{
    if (!deferred || !ref.current) return;
    if (typeof IntersectionObserver === 'undefined') {
      setNativeFallback(true); setAdmitted(true); return;
    }
    release.current = watchImage(ref.current,()=>setAdmitted(true));
    return ()=>{release.current?.(); release.current=null;};
  },[deferred]);
  useEffect(()=>{
    const img=ref.current;
    if (admitted && img?.complete && img.naturalWidth>0) {
      setLoaded(true); release.current?.(); release.current=null;
    }
  },[admitted]);
  const settle=()=>{release.current?.();release.current=null;};
  // The deferred image keeps its original layout but has no source until admitted.
  // An SSR <noscript> image provides native lazy loading without JavaScript.
  return <>
    <img {...props} ref={ref} src={admitted?src:undefined}
      className={`${className} store-image${loaded && deferred?' store-image-revealed':''}${failed?' store-image-failed':''}`}
      data-store-image={deferred&&!admitted?'waiting':failed?'failed':loaded?'ready':'loading'}
      loading={strategy==='native'||nativeFallback?'lazy':'eager'} decoding="async"
      fetchPriority={strategy==='priority'?'high':deferred?'low':'auto'}
      onLoad={()=>{setLoaded(true);settle();}}
      onError={event=>{if (!admitted) return;setFailed(true);settle();onError?.(event);}} />
    {deferred && <noscript><img {...props} src={src} className={className} loading="lazy" decoding="async" /></noscript>}
  </>;
}
// A changed URL/strategy remounts the instance and releases its previous slot.
export function StoreImage(props:Props){return <ImageInstance key={`${props.strategy??'native'}:${props.src}`} {...props}/>;}
