import { useEffect, useRef, useState } from 'react';

const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
export const browserDemo = import.meta.env?.VITE_STAYFINDER_MODE === 'browser';
export function mergeCollection(base, local, remote) {
  const before = new Map(base.map(item => [item.id,item]));
  const after = new Map(local.map(item => [item.id,item]));
  const removed = new Set(base.filter(item => !after.has(item.id)).map(item => item.id));
  const merged = remote.filter(item => !removed.has(item.id)).map(item =>
    after.has(item.id) && before.has(item.id) && !equal(before.get(item.id),after.get(item.id)) ? after.get(item.id) : item);
  const present = new Set(merged.map(item => item.id));
  const added = local.filter(item => !before.has(item.id) && !present.has(item.id));
  const prepend = added.length && local[0]?.id === added[0].id;
  return prepend ? [...added,...merged] : [...merged,...added];
}

function useBrowserCollection(name, fallback) {
  const key = 'sf-browser-demo-' + name;
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Browser storage unavailable. */ } }, [key,value]);
  useEffect(() => {
    const update = event => {
      if (event.key !== key || !event.newValue) return;
      try { setValue(JSON.parse(event.newValue)); } catch { /* Ignore incomplete values. */ }
    };
    window.addEventListener('storage',update);
    return () => window.removeEventListener('storage',update);
  }, [key]);
  return [value,setValue,'ready'];
}

export function useSharedCollection(name, fallback) {
  return browserDemo ? useBrowserCollection(name, fallback) : useRemoteCollection(name, fallback);
}

function useRemoteCollection(name, fallback) {
  const [value, setValue] = useState(fallback);
  const [status, setStatus] = useState('loading');
  const current = useRef(value);
  const baseline = useRef(null);
  const busy = useRef(false);
  const active = useRef(true);
  const sync = useRef(null);
  current.current = value;
  useEffect(() => {
    active.current = true;
    async function exchange() {
      if (busy.current) return;
      busy.current = true;
      try {
        const url = '/api/shared/' + name;
        const base = baseline.current;
        const local = current.current;
        const dirty = base && !equal(base.items,local);
        const response = await fetch(url, dirty ? {method:'PUT',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({revision:base.revision,items:local})} : {});
        const remote = await response.json();
        if (!active.current) return;
        if (response.status === 409 && base) {
          const merged = mergeCollection(base.items,current.current,remote.items);
          baseline.current = remote; current.current = merged; setValue(merged);
        } else {
          if (!response.ok || !Array.isArray(remote.items)) throw new Error('HTTP ' + response.status + ', collection ' + Array.isArray(remote.items));
          if (!base || (!dirty && equal(current.current,local))) {
            baseline.current = remote;
            if (!equal(current.current,remote.items)) { current.current = remote.items; setValue(remote.items); }
          } else if (dirty) {
            baseline.current = remote;
          }
        }
        setStatus('ready');
      } catch (error) { if (active.current) setStatus('offline:' + name + ':' + error.message); }
      finally { busy.current = false; }
    }
    sync.current = exchange;
    exchange();
    const timer = setInterval(exchange, 5000);
    return () => { active.current = false; clearInterval(timer); sync.current = null; };
  }, [name]);
  useEffect(() => { if (baseline.current) sync.current?.(); }, [value]);
  return [value, setValue, status];
}
