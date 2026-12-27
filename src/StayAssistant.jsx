import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, X, Send, RotateCcw, MessageCircle } from 'lucide-react';
import { useStore } from './store';
import { answerQuestion, suggestions } from './services/stayAssistant';

const welcome = {role:'assistant', text:'Hi! I’m StayFinder AI. I can help you explore listings, compare stays and estimate costs using the data in this app. I currently use local rules.'};
export default function StayAssistant() {
  const { properties, profile, compare } = useStore();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([welcome]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const timer = useRef(null);
  const bottom = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (open) bottom.current?.scrollIntoView({block:'nearest'}); }, [messages, typing, open]);
  useEffect(() => { setOpen(false); }, [pathname]);
  function send(text) {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    setMessages(old => [...old, {role:'user', text:trimmed}]); setInput(''); setTyping(true);
    timer.current = setTimeout(() => {
      try {
        const reply = answerQuestion(trimmed, {properties, profile, compare});
        setMessages(old => [...old, {role:'assistant', ...reply}]);
      } catch {
        setMessages(old => [...old, {role:'assistant', text:'I could not complete that request. Please try again.'}]);
      } finally { setTyping(false); }
    }, 350);
  }
  function clear() { clearTimeout(timer.current); setMessages([welcome]); setTyping(false); setInput(''); }
  return <div className="assistant-widget">
    {open && <section className="chat-window" aria-label="StayFinder AI assistant">
      <header className="chat-header"><div className="chat-brand"><span><Sparkles size={21}/></span><div><b>StayFinder AI</b><small>Local assistant</small></div></div>
        <div className="chat-tools"><button onClick={clear} aria-label="Clear conversation" title="Clear conversation"><RotateCcw size={17}/></button><button onClick={() => setOpen(false)} aria-label="Close assistant"><X size={19}/></button></div>
      </header>
      <div className="chat-messages" aria-live="polite">
        {messages.map((m,i) => <div className={'chat-message ' + m.role} key={i}><p>{m.text}</p>
          {m.actions?.map(a => <Link key={a.to + a.label} to={a.to} onClick={() => setOpen(false)}>{a.label} →</Link>)}</div>)}
        {typing && <div className="chat-message assistant typing">Thinking…</div>}
        {messages.length === 1 && <div className="chat-suggestions">{suggestions.map(s => <button key={s} onClick={() => send(s)}>{s}</button>)}</div>}
        <div ref={bottom}/>
      </div>
      <form className="chat-input" onSubmit={e => {e.preventDefault();send(input);}}>
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about student stays…" aria-label="Message StayFinder AI" maxLength={500}/>
        <button className="button primary" disabled={!input.trim() || typing} aria-label="Send message"><Send size={18}/></button>
      </form>
    </section>}
    <button className="chat-launch" onClick={() => setOpen(!open)} aria-label={open ? 'Close StayFinder AI' : 'Open StayFinder AI'} aria-expanded={open}>
      {open ? <X size={22}/> : <><MessageCircle size={22}/><span>StayFinder AI</span></>}
    </button>
  </div>;
}
