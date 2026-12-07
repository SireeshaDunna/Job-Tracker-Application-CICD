import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';

const stages = ['Applied','Interview','Offer','Rejected'];
const endpoint = '/api/applications';
function blank() {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  return {company:'', role:'', appliedOn:today.toISOString().slice(0,10), stage:'Applied', notes:''};
}
async function request(path = '', method = 'GET', data) {
  const response = await fetch(endpoint + path, {
    method, headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)
  });
  if (!response.ok) throw new Error('Request failed (' + response.status + ').');
  if (response.status !== 204) return response.json();
}
function Desk() {
  const [rows, setRows] = useState([]);
  const [query,setQuery] = useState('');
  const [stage,setStage] = useState('');
  const [draft,setDraft] = useState(blank);
  const [error,setError] = useState('');
  const [formError,setFormError] = useState('');
  const [busy,setBusy] = useState(false);
  const [loading,setLoading] = useState(true);
  const dialog = useRef(null);
  async function load() {
    setLoading(true);
    setError('');
    try { setRows(await request()); }
    catch { setError('Could not load applications. Check that the API is running.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  function edit(row) {
    setDraft(row || blank());
    setFormError('');
    dialog.current.showModal();
  }
  async function save(event) {
    event.preventDefault();
    if (!draft.company.trim() || !draft.role.trim()) {
      setFormError('Enter a company and role.'); return;
    }
    setBusy(true);
    try {
      await request(draft.id ? '/' + draft.id : '', draft.id ? 'PUT' : 'POST', draft);
      dialog.current.close();
      await load();
    } catch (e) { setFormError(e.message); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!window.confirm('Delete the application to ' + draft.company + '?')) return;
    setBusy(true);
    try { await request('/' + draft.id,'DELETE'); dialog.current.close(); await load(); }
    catch (e) { setFormError(e.message); }
    finally { setBusy(false); }
  }
  function field(key) {
    return {value:draft[key] ?? '', onChange:e=>setDraft({...draft,[key]:e.target.value})};
  }
  const visible = rows.filter(r=>(!stage || r.stage===stage) &&
    (r.role+' '+r.company).toLowerCase().includes(query.trim().toLowerCase()));
  return <><header><b>▦ &nbsp; Application Desk</b><span>Personal workspace</span></header>
    <main><section className="heading"><h1>Job applications</h1><button onClick={()=>edit()}>+ Add application</button></section>
    <section className="stats" aria-label="Applications by stage">{stages.map(s=><button className={'stat '+s} key={s} aria-pressed={stage===s} onClick={()=>setStage(stage===s?'':s)}><span>{s}</span><strong>{loading||error?'—':rows.filter(r=>r.stage===s).length}</strong></button>)}</section>
    <section className="panel"><div className="filters"><input aria-label="Search applications" placeholder="Search company or role" value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label="Filter by stage" value={stage} onChange={e=>setStage(e.target.value)}><option value="">All stages</option>{stages.map(s=><option key={s}>{s}</option>)}</select></div>
    {error?<p role="alert">{error} <button onClick={load}>Retry</button></p>:loading?<p>Loading applications…</p>:visible.length?<div className="scroll"><table><thead><tr>{['Company','Role','Applied on','Stage',''].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{visible.map(r=><tr key={r.id}><th scope="row">{r.company}</th><td>{r.role}</td><td>{r.appliedOn}</td><td><span className={'tag '+r.stage}>{r.stage}</span></td><td><button className="link" onClick={()=>edit(r)} aria-label={'Edit '+r.role+' at '+r.company}>Edit</button></td></tr>)}</tbody></table></div>:<p>{rows.length?'No applications match these filters.':'Add your first application to start tracking your search.'}</p>}</section></main>
    <dialog ref={dialog} aria-labelledby="editor" onCancel={e=>{if(busy)e.preventDefault()}}><form onSubmit={save}><h2 id="editor">{draft.id?'Edit application':'New application'}</h2>
    <label>Company<input required maxLength={120} {...field('company')}/></label><label>Role<input required maxLength={160} {...field('role')}/></label>
    <label>Applied on<input type="date" required {...field('appliedOn')}/></label><label>Stage<select {...field('stage')}>{stages.map(s=><option key={s}>{s}</option>)}</select></label>
    <label>Notes<textarea rows="3" maxLength={2000} {...field('notes')}/></label>{formError&&<p role="alert">{formError}</p>}
    <footer>{draft.id&&<button type="button" className="danger" disabled={busy} onClick={remove}>Delete</button>}<button className="secondary" type="button" disabled={busy} onClick={()=>dialog.current.close()}>Cancel</button><button disabled={busy}>Save</button></footer></form></dialog></>;
}
createRoot(document.getElementById('root')).render(<Desk/>);
