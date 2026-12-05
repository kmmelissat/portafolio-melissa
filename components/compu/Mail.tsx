"use client";
/* Contacto como Mail en macOS: tres columnas y una ventana para redactar que abre el correo de quien visita */
import { useState } from "react";
import { useLang } from "../Providers";
import { ui, mail, links } from "@/lib/content";
import "./mail.css";

const paths = {
  inbox: "M3 11.500 5.500 4.500h9L17 11.500V16H3zM3 11.500h4c0 1.600 1.200 2.600 3 2.600s3-1 3-2.600h4",
  sent: "M17 3 3 8.800l5.600 2.600L11.200 17zM8.600 11.400 17 3",
  draft: "M5 2.800h6.500L15 6.300V17H5zM11.500 2.800v3.500H15",
  compose: "M9 4H4v12h12v-5M8 12l.600-3L15.500 2.100l2.400 2.400L11 11.400z",
  reply: "M8 5 3 10l5 5M3.500 10H11c3.500 0 6 2 6 6",
  link: "M8.500 11.500l3-3M9 6l1.500-1.500a3.500 3.500 0 0 1 5 5L14 11M11 14l-1.500 1.500a3.500 3.500 0 0 1-5-5L6 9",
  copy: "M7 7h10v10H7zM13 7V3H3v10h4",
};
const G = ({ d }: { d: keyof typeof paths }) => <svg viewBox="0 0 20 20" aria-hidden><path d={paths[d]} /></svg>;

type Box = "inbox" | "drafts" | "sent";

export default function Mail({ lights }: { lights: React.ReactNode }) {
  const { lang } = useLang();
  const [box, setBox] = useState<Box>("inbox");
  const [writing, setWriting] = useState(true);
  const [from, setFrom] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);
  const draft = Boolean(subject || body);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = from.trim() ? `${body}\n\n${from.trim()}` : body;
    window.location.href = `mailto:${links.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    setSent(true);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(links.email); } catch { return; }
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  };
  const social = [["GitHub", links.github], ["LinkedIn", links.linkedin]].filter(([, href]) => href);
  const boxes = [["inbox", "inbox", mail.inbox[lang], 1], ["drafts", "draft", mail.drafts[lang], draft ? 1 : 0], ["sent", "sent", mail.sentBox[lang], 0]] as const;
  const title = boxes.find((b) => b[0] === box)![2];
  const row = box === "inbox" ? { who: "Melissa Torres", subject: ui.contactTitle[lang], preview: ui.contactText[lang] }
    : box === "drafts" && draft ? { who: "Melissa Torres", subject: subject || mail.compose[lang], preview: body } : null;

  return (
    <div className="mail">
      <aside className="mSide">
        <div className="mBar">{lights}</div>
        <h3>{mail.favorites[lang]}</h3>
        {boxes.map(([id, icon, name, count]) => <button key={id} type="button" className={box === id ? "on" : ""} onClick={() => setBox(id)}><G d={icon} /><span>{name}</span>{count > 0 && <em>{count}</em>}</button>)}
        {social.length > 0 && <><h3>{mail.elsewhere[lang]}</h3>{social.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noreferrer"><G d="link" /><span>{name}</span><em>↗</em></a>)}</>}
      </aside>

      <section className="mList">
        <div className="mBar"><span className="mLights">{lights}</span><strong>{title}</strong></div>
        {row ? <button type="button" className="mRow" onClick={() => box === "drafts" && setWriting(true)}><b>{row.who}<time>{mail.today[lang]}</time></b><span>{row.subject}</span><small>{row.preview}</small></button> : <p className="mEmpty">{mail.empty[lang]}</p>}
      </section>

      <section className="mRead">
        <div className="mBar">
          <span className="mLights">{lights}</span>
          <button type="button" onClick={() => setWriting(true)} aria-label={mail.compose[lang]} title={mail.compose[lang]}><G d="compose" /></button>
          <button type="button" onClick={() => { setSubject(`Re: ${ui.contactTitle[lang]}`); setWriting(true); }} aria-label={mail.reply[lang]} title={mail.reply[lang]}><G d="reply" /></button>
          <button type="button" className="wide" onClick={copy}><G d="copy" /><span aria-live="polite">{copied ? ui.copied[lang] : mail.copyAddress[lang]}</span></button>
        </div>
        {box === "inbox" ? <article>
          <header><i aria-hidden>MT</i><div><b>Melissa Torres</b><span>{ui.contactTitle[lang]}</span><small>{mail.to[lang]}: {mail.you[lang]}</small></div><time>{mail.today[lang]}</time></header>
          <p>{mail.hello[lang]}</p><p>{ui.contactText[lang]} {mail.invite[lang]}</p>
          <p>{ui.email[lang]}: <a href={`mailto:${links.email}`}>{links.email}</a>{social.map(([name, href]) => <span key={name}><br />{name}: <a href={href} target="_blank" rel="noreferrer">{href.replace(/^https:\/\/(www\.)?/, "")}</a></span>)}</p>
          <p>Melissa</p>
        </article> : <p className="mEmpty">{mail.none[lang]}</p>}
      </section>

      {writing && <form className="mCompose" onSubmit={send} onChange={() => setSent(false)} aria-label={mail.compose[lang]}>
        <div className="mBar">
          <div className="lights"><button type="button" className="r" onClick={() => setWriting(false)} aria-label={mail.close[lang]} /><button type="button" className="y" onClick={() => setWriting(false)} aria-label={mail.close[lang]} /><span className="g" /></div>
          <button type="submit" aria-label={mail.send[lang]} title={mail.send[lang]}><G d="sent" /></button>
          <strong>{subject || mail.compose[lang]}</strong>
        </div>
        <p className="mField"><span>{mail.to[lang]}:</span><b>Melissa Torres</b></p>
        <label className="mField"><span>{mail.subject[lang]}:</span><input required value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
        <label className="mField"><span>{mail.from[lang]}:</span><input value={from} onChange={(e) => setFrom(e.target.value)} placeholder={mail.fromHint[lang]} autoComplete="name" /></label>
        <textarea required value={body} onChange={(e) => setBody(e.target.value)} placeholder={mail.bodyHint[lang]} aria-label={mail.message[lang]} />
        <div className="mIdeas">{mail.ideas.map((x) => <button key={x.label.es} type="button" onClick={() => { setSubject(x.label[lang]); setBody(x.body[lang]); setSent(false); }}>{x.label[lang]}</button>)}</div>
        <div className="mFoot"><p role="status">{sent ? mail.sent[lang] : mail.note[lang]}</p><button type="submit">{mail.send[lang]}</button></div>
      </form>}
    </div>
  );
}
