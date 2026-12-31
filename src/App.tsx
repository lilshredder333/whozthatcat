import { useRef, useState } from 'react';
import { Cat, Camera, Sparkles, ArrowUpRight, X, ScanFace, Heart, ShieldCheck } from 'lucide-react';

export default function App() {
  const input = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [dragging, setDragging] = useState(false);
  const [catName, setCatName] = useState('');
  const [started, setStarted] = useState(false);

  function accept(file?: File) {
    if (!file || !file.type.startsWith('image/')) return;
    if (photo) URL.revokeObjectURL(photo);
    setPhoto(URL.createObjectURL(file));
    setFileName(file.name);
    setStarted(false);
  }
  function clear() {
    if (photo) URL.revokeObjectURL(photo);
    setPhoto(null); setFileName(''); setCatName(''); setStarted(false);
    if (input.current) input.current.value = '';
  }

  return <main className="shell">
    <nav className="nav"><a className="brand" href="#"><span className="brand-icon"><Cat size={19}/></span> whozthatcat<span className="dot">.</span></a><span className="nav-note">A VERY IMPORTANT CAT TEST</span><a className="github" href="https://github.com/lilshredder333/whozthatcat" target="_blank" rel="noreferrer">PROJECT <ArrowUpRight size={14}/></a></nav>
    <section className="hero">
      <div className="eyebrow"><span className="pulse"/> THE ULTIMATE CAT PARENT TEST</div>
      <h1>you know your cat.<br/><em>or do you?</em></h1>
      <p className="intro">A thousand cats. One familiar face. Let's find out if you're actually paying attention.</p>
      <div className="upload-wrap">
        {!photo ? <div className={'dropzone '+(dragging?'dragging':'')} onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);accept(e.dataTransfer.files[0])}} onClick={()=>input.current?.click()} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')input.current?.click()}}>
          <input ref={input} type="file" accept="image/*" hidden onChange={e=>accept(e.target.files?.[0])}/>
          <div className="upload-icon"><Camera size={24}/></div><strong>first, introduce your suspect.</strong><span>Drop a photo of your cat here, or <u>browse files</u></span><small>JPG, PNG or WEBP · processed locally</small>
        </div> : <div className="preview-card"><img src={photo} alt="Your cat"/><div className="preview-info"><span className="tiny-label">THE MAIN CHARACTER</span><strong>{fileName}</strong><span>Looking very suspicious already.</span></div><button className="icon-btn" onClick={clear} aria-label="Remove photo"><X size={18}/></button></div>}
        {photo && <div className="setup"><label htmlFor="catname">WHAT DO YOU CALL THIS LITTLE MENACE?</label><input id="catname" value={catName} onChange={e=>setCatName(e.target.value)} placeholder="e.g. Sir Pounce, Miso, The Landlord..."/><button className="start" onClick={()=>setStarted(true)} disabled={!catName.trim()}>LET'S PLAY <Sparkles size={17}/></button>{started && <p className="notice">Photo saved in this session. The quiz engine is the next feature to connect — no fake results here. <span>✓</span></p>}</div>}
      </div>
      <div className="footnote"><ShieldCheck size={15}/> Your photo stays in this browser. No uploads, no catfishing.</div>
    </section>
    <section className="how"><div className="section-head"><span>THE BRIEFING</span><span>01 — 03</span></div><div className="steps"><article><div className="step-icon"><Camera size={19}/></div><b>01 / THE MUGSHOT</b><h3>Upload your cat.</h3><p>Give us a good look at the furry little suspect.</p></article><article><div className="step-icon"><ScanFace size={19}/></div><b>02 / THE LINEUP</b><h3>Meet the impostors.</h3><p>We'll find cats with suspiciously similar looks.</p></article><article><div className="step-icon"><Heart size={19}/></div><b>03 / THE TEST</b><h3>Pick your own.</h3><p>Can you spot your ride-or-die in a crowd?</p></article></div></section>
    <footer><span>MADE WITH <span className="heart">♥</span> AND QUESTIONABLE CAT KNOWLEDGE</span><span>NO CATS WERE JUDGED. MUCH.</span></footer>
  </main>;
}