'use client';
/**
 * components/admin/ScenarioForm.jsx
 * Tabbed form: Basic Info | Media | Content | Features | Training & Assessment
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const CATEGORIES = [
  'emergency','critical-care','airway','perinatal','patient-assessment',
  'medication','mental-health','surgical','pediatric','essentials',
  'ems','air-paramedic','oncology','regional-anesthesia','allied-health','tactical', 'environmental',
];
const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];
const SIM_TYPES    = ['Procedural', 'Assessment', 'Communication', 'Combined'];
const AGE_GROUPS   = ['Neonate (Newborn)','Infant','Pediatric','Adolescent','Adult','Geriatric','All Ages'];
const TABS         = ['Basic Info','Media','Content','Features','Training & Assessment'];

const EMPTY = {
  title:'', slug:'', category:'emergency', tag:'',
  simulationType:'Procedural', duration:'', ageGroup:'', targetAudience:'',
  difficulty:'Intermediate', badge:'', active:true,
  image:'', bannerImage:'', videoUrl:'',
  description:'', aboutCourse:'',
  objectives:[''], references:[''], coreSkills:[{title:'',description:''}],
  hasAiPatient:false, hasNLP:false, hasMultiplayer:false, hasPhysicsBased:false,
  customizationOptions:[''],
  trainingDescription:'', trainingFeatures:[''],
  assessmentDescription:'', assessmentFeatures:[''],
};

function TabBtn({ label, active, onClick, index }) {
  return (
    <button type="button" onClick={onClick} style={{
      padding:'10px 20px', border:'none',
      borderBottom: active ? '2px solid #1A6FA0' : '2px solid transparent',
      background:'none', color: active ? '#1A6FA0' : '#6b7280',
      fontWeight: active ? 700 : 500, fontSize:'13.5px',
      cursor:'pointer', whiteSpace:'nowrap',
    }}>
      {index + 1}. {label}
    </button>
  );
}

function Field({ label, required, children }) {
  return (
    <div className="admin-form-group">
      <label className="admin-label">
        {label}{required && <span style={{color:'#ef4444'}}> *</span>}
      </label>
      {children}
    </div>
  );
}

function ListEditor({ items, onChange, placeholder='', multiline=false }) {
  const update = (i, v) => { const n=[...items]; n[i]=v; onChange(n); };
  const add    = () => onChange([...items,'']);
  const remove = (i) => onChange(items.filter((_,idx)=>idx!==i));
  return (
    <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
      {items.map((item,i) => (
        <div key={i} style={{display:'flex',gap:'8px',alignItems:'flex-start'}}>
          {multiline
            ? <textarea className="admin-textarea" rows={2} value={item} onChange={e=>update(i,e.target.value)} placeholder={placeholder} style={{flex:1}} />
            : <input className="admin-input" value={item} onChange={e=>update(i,e.target.value)} placeholder={placeholder} style={{flex:1}} />
          }
          <button type="button" className="admin-btn admin-btn--danger admin-btn--icon admin-btn--sm" onClick={()=>remove(i)}>
            <i className="fa-solid fa-minus" />
          </button>
        </div>
      ))}
      <button type="button" className="admin-btn admin-btn--outline admin-btn--sm" onClick={add} style={{alignSelf:'flex-start'}}>
        <i className="fa-solid fa-plus" /> Add
      </button>
    </div>
  );
}

function CoreSkillsEditor({ items, onChange }) {
  const update = (i,f,v) => { const n=[...items]; n[i]={...n[i],[f]:v}; onChange(n); };
  const add    = () => onChange([...items,{title:'',description:''}]);
  const remove = (i) => onChange(items.filter((_,idx)=>idx!==i));
  return (
    <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
      {items.map((item,i) => (
        <div key={i} className="admin-card" style={{padding:'14px'}}>
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:'10px'}}>
            <span style={{fontSize:'13px',fontWeight:600,color:'#0F2D52'}}>Skill {i+1}</span>
            <button type="button" className="admin-btn admin-btn--danger admin-btn--icon admin-btn--sm" onClick={()=>remove(i)}>
              <i className="fa-solid fa-trash" />
            </button>
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Skill Title</label>
            <input className="admin-input" value={item.title} onChange={e=>update(i,'title',e.target.value)} placeholder="e.g. Performing Arterial Line Placement" />
          </div>
          <div className="admin-form-group" style={{margin:0}}>
            <label className="admin-label">Skill Description</label>
            <textarea className="admin-textarea" rows={3} value={item.description} onChange={e=>update(i,'description',e.target.value)} placeholder="Describe what the learner does…" />
          </div>
        </div>
      ))}
      <button type="button" className="admin-btn admin-btn--outline admin-btn--sm" onClick={add} style={{alignSelf:'flex-start'}}>
        <i className="fa-solid fa-plus" /> Add Core Skill
      </button>
    </div>
  );
}

export default function ScenarioForm({ initial={}, isEdit=false }) {
  const router = useRouter();
  const [tab,    setTab]    = useState(0);
  const [form,   setForm]   = useState({...EMPTY, ...initial});
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  function set(key, val) {
    setForm(prev => ({...prev, [key]:val}));
    if (key==='title' && !isEdit) {
      setForm(prev => ({
        ...prev, title:val,
        slug: val.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),
      }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setSaving(true);

    const required = ['title','slug','category','simulationType','duration','ageGroup','targetAudience','description','aboutCourse'];
    for (const f of required) {
      if (!form[f]?.trim()) {
        setError(`"${f}" is required. Please check all tabs.`);
        setSaving(false); return;
      }
    }
    if (!form.objectives.filter(o=>o.trim()).length) {
      setError('At least one learning objective is required.');
      setSaving(false); return;
    }

    const payload = {
      ...form,
      objectives:           form.objectives.filter(o=>o.trim()),
      references:           form.references.filter(r=>r.trim()),
      customizationOptions: form.customizationOptions.filter(c=>c.trim()),
      trainingFeatures:     form.trainingFeatures.filter(f=>f.trim()),
      assessmentFeatures:   form.assessmentFeatures.filter(f=>f.trim()),
      coreSkills:           form.coreSkills.filter(s=>s.title.trim()),
      ...(isEdit && {_id:initial._id}),
    };

    const res  = await fetch('/api/admin/scenarios', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!data.success) { setError(data.error||'Failed to save.'); setSaving(false); return; }
    router.push('/admin/simulation-library');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div style={{background:'#fef2f2',border:'1px solid #fca5a5',borderRadius:'8px',padding:'12px 16px',color:'#b91c1c',fontSize:'13px',marginBottom:'20px'}}>
          <i className="fa-solid fa-circle-exclamation" style={{marginRight:'8px'}} />{error}
        </div>
      )}

      {/* Tab bar */}
      <div style={{display:'flex',borderBottom:'1px solid #e5e7eb',marginBottom:'24px',overflowX:'auto'}}>
        {TABS.map((t,i) => <TabBtn key={t} label={t} index={i} active={tab===i} onClick={()=>setTab(i)} />)}
      </div>

      {/* Tab 1: Basic Info */}
      {tab===0 && (
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'20px'}}>
          <div style={{gridColumn:'1 / -1'}}>
            <Field label="Title" required>
              <input className="admin-input" required value={form.title} onChange={e=>set('title',e.target.value)} placeholder="e.g. Neonatal Advanced Airway Insertion" />
            </Field>
          </div>
          <Field label="Slug" required>
            <input className="admin-input" required value={form.slug} onChange={e=>set('slug',e.target.value)} placeholder="neonatal-advanced-airway-insertion" />
          </Field>
          <Field label="Category" required>
            <select className="admin-form-select" value={form.category} onChange={e=>set('category',e.target.value)}>
              {CATEGORIES.map(c=><option key={c} value={c}>{c.replace(/-/g,' ').replace(/\b\w/g,l=>l.toUpperCase())}</option>)}
            </select>
          </Field>
          <Field label="Tag (display label)">
            <input className="admin-input" value={form.tag} onChange={e=>set('tag',e.target.value)} placeholder="e.g. Perinatal Collection" />
          </Field>
          <Field label="Simulation Type" required>
            <select className="admin-form-select" value={form.simulationType} onChange={e=>set('simulationType',e.target.value)}>
              {SIM_TYPES.map(t=><option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Duration" required>
            <input className="admin-input" required value={form.duration} onChange={e=>set('duration',e.target.value)} placeholder="e.g. 15–20 minutes" />
          </Field>
          <Field label="Patient Age Group" required>
            <select className="admin-form-select" value={form.ageGroup} onChange={e=>set('ageGroup',e.target.value)}>
              <option value="">Select age group…</option>
              {AGE_GROUPS.map(a=><option key={a} value={a}>{a}</option>)}
            </select>
          </Field>
          <Field label="Target Audience" required>
            <input className="admin-input" required value={form.targetAudience} onChange={e=>set('targetAudience',e.target.value)} placeholder="e.g. Nursing Students, Medical Students" />
          </Field>
          <Field label="Difficulty">
            <select className="admin-form-select" value={form.difficulty} onChange={e=>set('difficulty',e.target.value)}>
              {DIFFICULTIES.map(d=><option key={d} value={d}>{d}</option>)}
            </select>
          </Field>
          <Field label="Badge">
            <input className="admin-input" value={form.badge} onChange={e=>set('badge',e.target.value)} placeholder="e.g. NRP-Aligned" />
          </Field>
          <Field label="Status">
            <select className="admin-form-select" value={form.active?'active':'inactive'} onChange={e=>set('active',e.target.value==='active')}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </Field>
        </div>
      )}

      {/* Tab 2: Media */}
      {tab===1 && (
        <div style={{display:'flex',flexDirection:'column',gap:'20px'}}>
          <Field label="Thumbnail / Card Image URL" required>
            <input className="admin-input" value={form.image} onChange={e=>set('image',e.target.value)} placeholder="https://medvr.education/wp-content/uploads/…" />
            {form.image && <img src={form.image} alt="Preview" style={{marginTop:'10px',maxHeight:'120px',borderRadius:'8px',objectFit:'cover'}} />}
          </Field>
          <Field label="Banner / Hero Image URL">
            <input className="admin-input" value={form.bannerImage} onChange={e=>set('bannerImage',e.target.value)} placeholder="https://medvr.education/wp-content/uploads/…" />
            {form.bannerImage && <img src={form.bannerImage} alt="Banner" style={{marginTop:'10px',maxHeight:'160px',width:'100%',borderRadius:'8px',objectFit:'cover'}} />}
          </Field>
          <Field label="Hero Video URL (mp4)">
            <input className="admin-input" value={form.videoUrl} onChange={e=>set('videoUrl',e.target.value)} placeholder="https://…/video.mp4" />
            {form.videoUrl && <video src={form.videoUrl} muted autoPlay loop style={{marginTop:'10px',maxHeight:'200px',width:'100%',borderRadius:'8px'}} />}
          </Field>
        </div>
      )}

      {/* Tab 3: Content */}
      {tab===2 && (
        <div style={{display:'flex',flexDirection:'column',gap:'24px'}}>
          <Field label="Short Description (listing card)" required>
            <textarea className="admin-textarea" rows={3} required value={form.description} onChange={e=>set('description',e.target.value)} placeholder="Brief description shown on the simulation library card…" />
          </Field>
          <Field label="About the Course" required>
            <textarea className="admin-textarea" rows={6} required value={form.aboutCourse} onChange={e=>set('aboutCourse',e.target.value)} placeholder="Full course description shown on the detail page…" />
          </Field>
          <Field label="Learning Objectives" required>
            <ListEditor items={form.objectives} onChange={v=>set('objectives',v)} placeholder="e.g. Recognizing indications for advanced airway placement…" multiline />
          </Field>
          <Field label="Core Skills">
            <CoreSkillsEditor items={form.coreSkills} onChange={v=>set('coreSkills',v)} />
          </Field>
          <Field label="References">
            <ListEditor items={form.references} onChange={v=>set('references',v)} placeholder="e.g. Weiner, G. M. (2021). Textbook of neonatal resuscitation…" multiline />
          </Field>
        </div>
      )}

      {/* Tab 4: Features */}
      {tab===3 && (
        <div style={{display:'flex',flexDirection:'column',gap:'24px'}}>
          <div className="admin-card" style={{padding:'20px'}}>
            <h3 style={{fontSize:'14px',fontWeight:700,color:'#0F2D52',marginBottom:'16px'}}>Platform Features</h3>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px'}}>
              {[
                {key:'hasAiPatient',   label:'AI Patient Assessment',      icon:'fa-robot'},
                {key:'hasNLP',         label:'Natural Language Processing', icon:'fa-comment-dots'},
                {key:'hasMultiplayer', label:'Multi-player Sessions',       icon:'fa-users'},
                {key:'hasPhysicsBased',label:'Physics-based Interactions',  icon:'fa-hand'},
              ].map(({key,label,icon})=>(
                <label key={key} style={{display:'flex',alignItems:'center',gap:'10px',padding:'12px',border:`1.5px solid ${form[key]?'#1A6FA0':'#d1d5db'}`,borderRadius:'8px',cursor:'pointer',background:form[key]?'#eaf5fb':'#fff'}}>
                  <input type="checkbox" checked={form[key]} onChange={e=>set(key,e.target.checked)} style={{width:'16px',height:'16px'}} />
                  <i className={`fa-solid ${icon}`} style={{color:form[key]?'#1A6FA0':'#9ca3af'}} />
                  <span style={{fontSize:'13.5px',fontWeight:500,color:form[key]?'#0F2D52':'#6b7280'}}>{label}</span>
                </label>
              ))}
            </div>
          </div>
          <Field label="Customization Options">
            <ListEditor items={form.customizationOptions} onChange={v=>set('customizationOptions',v)} placeholder="e.g. Select LMA or Endotracheal Tube clinical pathways…" />
          </Field>
        </div>
      )}

      {/* Tab 5: Training & Assessment */}
      {tab===4 && (
        <div style={{display:'flex',flexDirection:'column',gap:'24px'}}>
          <div className="admin-card" style={{padding:'20px'}}>
            <h3 style={{fontSize:'14px',fontWeight:700,color:'#1A6FA0',marginBottom:'16px'}}>
              <i className="fa-solid fa-graduation-cap" style={{marginRight:'8px'}} />Training Mode
            </h3>
            <Field label="Training Description">
              <textarea className="admin-textarea" rows={4} value={form.trainingDescription} onChange={e=>set('trainingDescription',e.target.value)} placeholder="Describe what the training mode offers…" />
            </Field>
            <Field label="Training Features">
              <ListEditor items={form.trainingFeatures} onChange={v=>set('trainingFeatures',v)} placeholder="e.g. Photorealistic delivery room environment…" />
            </Field>
          </div>
          <div className="admin-card" style={{padding:'20px'}}>
            <h3 style={{fontSize:'14px',fontWeight:700,color:'#0F2D52',marginBottom:'16px'}}>
              <i className="fa-solid fa-clipboard-check" style={{marginRight:'8px'}} />Assessment Mode
            </h3>
            <Field label="Assessment Description">
              <textarea className="admin-textarea" rows={4} value={form.assessmentDescription} onChange={e=>set('assessmentDescription',e.target.value)} placeholder="Describe what the assessment mode evaluates…" />
            </Field>
            <Field label="Assessment Features">
              <ListEditor items={form.assessmentFeatures} onChange={v=>set('assessmentFeatures',v)} placeholder="e.g. Live scoring, Immediate feedback…" />
            </Field>
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{display:'flex',gap:'10px',marginTop:'32px',justifyContent:'space-between',alignItems:'center'}}>
        <div style={{display:'flex',gap:'8px'}}>
          {tab>0 && <button type="button" className="admin-btn admin-btn--outline" onClick={()=>setTab(tab-1)}><i className="fa-solid fa-chevron-left" /> Previous</button>}
          {tab<TABS.length-1 && <button type="button" className="admin-btn admin-btn--blue" onClick={()=>setTab(tab+1)}>Next <i className="fa-solid fa-chevron-right" /></button>}
        </div>
        <div style={{display:'flex',gap:'10px'}}>
          <button type="button" className="admin-btn admin-btn--outline" onClick={()=>router.push('/admin/simulation-library')}>Cancel</button>
          <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
            {saving ? <><i className="fa-solid fa-spinner fa-spin" /> Saving…</> : isEdit ? 'Save Changes' : 'Create Scenario'}
          </button>
        </div>
      </div>
    </form>
  );
}