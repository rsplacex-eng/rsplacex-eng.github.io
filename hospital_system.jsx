import { useState, useEffect } from "react";

const CORES = {
  vermelho: "#ef4444", laranja: "#f97316", amarelo: "#eab308",
  verde: "#22c55e", azul: "#3b82f6", roxo: "#8b5cf6",
  ciano: "#06b6d4", cinza: "#6b7280"
};

const PRIORIDADES = [
  { label: "Emergência",    cor: "#ef4444", tempo: "Imediato" },
  { label: "Muito Urgente", cor: "#f97316", tempo: "10 min"   },
  { label: "Urgente",       cor: "#eab308", tempo: "30 min"   },
  { label: "Pouco Urgente", cor: "#22c55e", tempo: "2 horas"  },
  { label: "Não Urgente",   cor: "#3b82f6", tempo: "4 horas"  },
];

const SETORES = ["UTI","Clínica Geral","Pediatria","Ortopedia","Cardiologia","Maternidade","Neurologia","Pronto-Socorro"];
const CARGOS  = ["Médico(a)","Enfermeiro(a)","Técnico(a) de Enfermagem","Farmacêutico(a)","Recepcionista"];
const TURNOS  = ["Manhã 07h-13h","Tarde 13h-19h","Noite 19h-01h","Madrugada 01h-07h"];

function gerarId() { return Math.random().toString(36).slice(2,9).toUpperCase(); }
function hora() { return new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}); }
function dataHoje() { return new Date().toLocaleDateString("pt-BR"); }

const dadosIniciais = {
  pacientes: [
    { id:"P001", nome:"Maria Silva",       idade:67, queixa:"Dor torácica",         prioridade:0, entrada:"08:14", setor:"Cardiologia",   status:"Aguardando" },
    { id:"P002", nome:"João Pereira",      idade:34, queixa:"Fratura no braço",     prioridade:2, entrada:"08:30", setor:"Ortopedia",     status:"Em atendimento" },
    { id:"P003", nome:"Ana Costa",         idade:8,  queixa:"Febre alta 39.8°C",    prioridade:1, entrada:"08:45", setor:"Pediatria",     status:"Aguardando" },
    { id:"P004", nome:"Carlos Mendes",     idade:52, queixa:"Hipertensão descontrolada", prioridade:2, entrada:"09:00", setor:"Clínica Geral", status:"Aguardando" },
    { id:"P005", nome:"Lucia Ferreira",    idade:29, queixa:"Corte profundo",       prioridade:3, entrada:"09:15", setor:"Pronto-Socorro", status:"Aguardando" },
  ],
  leitos: [
    { id:"L001", setor:"UTI",          numero:"01", status:"Ocupado",    paciente:"Roberto Alves",    entrada:"12/01" },
    { id:"L002", setor:"UTI",          numero:"02", status:"Ocupado",    paciente:"Sandra Rocha",     entrada:"14/01" },
    { id:"L003", setor:"UTI",          numero:"03", status:"Disponível", paciente:"",                 entrada:"" },
    { id:"L004", setor:"UTI",          numero:"04", status:"Limpeza",    paciente:"",                 entrada:"" },
    { id:"L005", setor:"Clínica Geral",numero:"01", status:"Ocupado",    paciente:"Paulo Neves",      entrada:"15/01" },
    { id:"L006", setor:"Clínica Geral",numero:"02", status:"Disponível", paciente:"",                 entrada:"" },
    { id:"L007", setor:"Clínica Geral",numero:"03", status:"Disponível", paciente:"",                 entrada:"" },
    { id:"L008", setor:"Pediatria",    numero:"01", status:"Ocupado",    paciente:"Lucas Brito (8)",  entrada:"16/01" },
    { id:"L009", setor:"Pediatria",    numero:"02", status:"Disponível", paciente:"",                 entrada:"" },
    { id:"L010", setor:"Ortopedia",    numero:"01", status:"Ocupado",    paciente:"Fernanda Lima",    entrada:"13/01" },
    { id:"L011", setor:"Cardiologia",  numero:"01", status:"Reservado",  paciente:"",                 entrada:"" },
    { id:"L012", setor:"Maternidade",  numero:"01", status:"Ocupado",    paciente:"Beatriz Santos",   entrada:"16/01" },
  ],
  funcionarios: [
    { id:"F001", nome:"Dr. Ricardo Souza",    cargo:"Médico(a)",                setor:"Cardiologia",   turno:"Manhã 07h-13h",   status:"Presente" },
    { id:"F002", nome:"Dra. Camila Oliveira", cargo:"Médico(a)",                setor:"Pediatria",     turno:"Manhã 07h-13h",   status:"Presente" },
    { id:"F003", nome:"Enf. Patrícia Lima",   cargo:"Enfermeiro(a)",            setor:"UTI",           turno:"Tarde 13h-19h",   status:"Ausente"  },
    { id:"F004", nome:"Dr. Marcos Vieira",    cargo:"Médico(a)",                setor:"Ortopedia",     turno:"Tarde 13h-19h",   status:"Presente" },
    { id:"F005", nome:"Tec. Juliana Ramos",   cargo:"Técnico(a) de Enfermagem", setor:"Clínica Geral", turno:"Noite 19h-01h",   status:"Folga"    },
    { id:"F006", nome:"Farm. André Costa",    cargo:"Farmacêutico(a)",          setor:"Clínica Geral", turno:"Manhã 07h-13h",   status:"Presente" },
  ],
  estoque: [
    { id:"M001", nome:"Dipirona 500mg",      categoria:"Analgésico",    qtd:480, minimo:100, unidade:"comprimidos", validade:"2026-08" },
    { id:"M002", nome:"Amoxicilina 500mg",   categoria:"Antibiótico",   qtd:45,  minimo:50,  unidade:"cápsulas",    validade:"2025-12" },
    { id:"M003", nome:"Soro Fisiológico 500ml",categoria:"Soro",         qtd:120, minimo:80,  unidade:"frascos",     validade:"2026-03" },
    { id:"M004", nome:"Adrenalina 1mg/ml",   categoria:"Emergência",    qtd:8,   minimo:20,  unidade:"ampolas",     validade:"2025-11" },
    { id:"M005", nome:"Luvas Descartáveis",  categoria:"EPI",           qtd:2400,minimo:500, unidade:"unidades",    validade:"2027-01" },
    { id:"M006", nome:"Seringa 10ml",        categoria:"Material",      qtd:380, minimo:200, unidade:"unidades",    validade:"2027-06" },
    { id:"M007", nome:"Omeprazol 20mg",      categoria:"Gastro",        qtd:22,  minimo:60,  unidade:"comprimidos", validade:"2025-10" },
    { id:"M008", nome:"Insulina Regular",    categoria:"Endócrino",     qtd:35,  minimo:30,  unidade:"frascos",     validade:"2025-09" },
  ],
};

// ── Modal simples ──────────────────────────────────────────
function Modal({ titulo, onClose, children }) {
  return (
    <div style={{ position:"fixed",inset:0,background:"#00000088",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16 }} onClick={onClose}>
      <div style={{ background:"#0f172a",border:"1px solid #1e3a5f",borderRadius:16,padding:28,minWidth:360,maxWidth:520,width:"100%",boxShadow:"0 25px 60px #000a" }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20 }}>
          <span style={{ fontSize:16,fontWeight:700,color:"#e2e8f0" }}>{titulo}</span>
          <button onClick={onClose} style={{ background:"none",border:"none",color:"#64748b",fontSize:20,cursor:"pointer" }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Campo({ label, children }) {
  return (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:"block",fontSize:12,color:"#94a3b8",marginBottom:6,textTransform:"uppercase",letterSpacing:1 }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle = { width:"100%",background:"#1e293b",border:"1px solid #334155",borderRadius:8,padding:"9px 12px",color:"#e2e8f0",fontSize:14,outline:"none" };
const selectStyle = { ...inputStyle };
const btnPrimary = { background:"linear-gradient(135deg,#0ea5e9,#0284c7)",color:"white",border:"none",borderRadius:8,padding:"10px 20px",cursor:"pointer",fontSize:14,fontWeight:600,width:"100%" };

// ── KPI Card ──────────────────────────────────────────────
function KpiCard({ icone, titulo, valor, sub, cor, pct }) {
  return (
    <div style={{ background:"#0f172a",border:"1px solid #1e3a5f",borderRadius:14,padding:20,display:"flex",flexDirection:"column",gap:8,position:"relative",overflow:"hidden" }}>
      <div style={{ position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${cor},${cor}44)` }} />
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
        <span style={{ fontSize:24 }}>{icone}</span>
        {pct !== undefined && (
          <span style={{ fontSize:11,background:cor+"22",color:cor,padding:"2px 8px",borderRadius:20,fontWeight:600 }}>{pct}%</span>
        )}
      </div>
      <div style={{ fontSize:28,fontWeight:800,color:"#f1f5f9",lineHeight:1 }}>{valor}</div>
      <div style={{ fontSize:13,color:"#64748b" }}>{titulo}</div>
      {sub && <div style={{ fontSize:11,color:cor,marginTop:2 }}>{sub}</div>}
    </div>
  );
}

// ── Badge ─────────────────────────────────────────────────
function Badge({ texto, cor }) {
  const mapa = { "Presente":"#22c55e","Ausente":"#ef4444","Folga":"#f97316","Ocupado":"#ef4444","Disponível":"#22c55e","Limpeza":"#eab308","Reservado":"#8b5cf6","Em atendimento":"#3b82f6","Aguardando":"#f97316","Alta":"#22c55e" };
  const c = cor || mapa[texto] || "#6b7280";
  return <span style={{ fontSize:11,background:c+"22",color:c,padding:"3px 10px",borderRadius:20,fontWeight:600,whiteSpace:"nowrap" }}>{texto}</span>;
}

// ══════════════════════════════════════════════════════════
export default function HospitalApp() {
  const [aba, setAba]       = useState("dashboard");
  const [dados, setDados]   = useState(dadosIniciais);
  const [modal, setModal]   = useState(null);
  const [busca, setBusca]   = useState("");
  const [form, setForm]     = useState({});

  const fecharModal = () => { setModal(null); setForm({}); };
  const setF = (k,v) => setForm(f=>({...f,[k]:v}));

  // ── KPIs ────────────────────────────────────────────────
  const totalLeitos    = dados.leitos.length;
  const leitosOcupados = dados.leitos.filter(l=>l.status==="Ocupado").length;
  const taxaOcupacao   = Math.round((leitosOcupados/totalLeitos)*100);
  const criticos       = dados.estoque.filter(e=>e.qtd<=e.minimo).length;
  const presentesHoje  = dados.funcionarios.filter(f=>f.status==="Presente").length;
  const filaEmergencia = dados.pacientes.filter(p=>p.prioridade===0).length;

  // ── Ações ────────────────────────────────────────────────
  const adicionarPaciente = () => {
    if(!form.nome||!form.queixa) return;
    const novo = { id:"P"+gerarId(), nome:form.nome, idade:Number(form.idade)||0, queixa:form.queixa, prioridade:Number(form.prioridade||4), entrada:hora(), setor:form.setor||"Pronto-Socorro", status:"Aguardando" };
    setDados(d=>({...d,pacientes:[...d.pacientes,novo]}));
    fecharModal();
  };

  const darAltaPaciente = (id) => setDados(d=>({...d,pacientes:d.pacientes.filter(p=>p.id!==id)}));

  const adicionarLeito = () => {
    if(!form.setor||!form.numero) return;
    const novo = { id:"L"+gerarId(), setor:form.setor, numero:form.numero, status:"Disponível", paciente:"", entrada:"" };
    setDados(d=>({...d,leitos:[...d.leitos,novo]}));
    fecharModal();
  };

  const alterarLeito = (id, campo, valor) => setDados(d=>({...d,leitos:d.leitos.map(l=>l.id===id?{...l,[campo]:valor}:l)}));

  const adicionarFuncionario = () => {
    if(!form.nome||!form.cargo) return;
    const novo = { id:"F"+gerarId(), nome:form.nome, cargo:form.cargo, setor:form.setor||"Clínica Geral", turno:form.turno||TURNOS[0], status:"Presente" };
    setDados(d=>({...d,funcionarios:[...d.funcionarios,novo]}));
    fecharModal();
  };

  const alterarStatus = (id, status) => setDados(d=>({...d,funcionarios:d.funcionarios.map(f=>f.id===id?{...f,status}:f)}));

  const adicionarItem = () => {
    if(!form.nome||!form.qtd) return;
    const novo = { id:"M"+gerarId(), nome:form.nome, categoria:form.categoria||"Geral", qtd:Number(form.qtd), minimo:Number(form.minimo||10), unidade:form.unidade||"unidades", validade:form.validade||"2026-12" };
    setDados(d=>({...d,estoque:[...d.estoque,novo]}));
    fecharModal();
  };

  const ajustarEstoque = (id, delta) => setDados(d=>({...d,estoque:d.estoque.map(e=>e.id===id?{...e,qtd:Math.max(0,e.qtd+delta)}:e)}));

  // ── Estilos base ─────────────────────────────────────────
  const thStyle = { padding:"10px 14px",textAlign:"left",fontSize:11,color:"#64748b",textTransform:"uppercase",letterSpacing:1,borderBottom:"1px solid #1e3a5f",fontWeight:600 };
  const tdStyle = { padding:"12px 14px",fontSize:13,color:"#cbd5e1",borderBottom:"1px solid #0f172a" };

  const abas = [
    { id:"dashboard", label:"📊 Dashboard" },
    { id:"triagem",   label:"🏥 Triagem"   },
    { id:"leitos",    label:"🛏️ Leitos"    },
    { id:"escala",    label:"👥 Escala"    },
    { id:"estoque",   label:"💊 Estoque"   },
  ];

  return (
    <div style={{ minHeight:"100vh",background:"#020c1b",color:"#e2e8f0",fontFamily:"'DM Sans',system-ui,sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&display=swap');*{box-sizing:border-box}::-webkit-scrollbar{width:6px;height:6px}::-webkit-scrollbar-track{background:#0f172a}::-webkit-scrollbar-thumb{background:#1e3a5f;border-radius:3px}input:focus,select:focus{border-color:#0ea5e9!important}tr:hover td{background:#0f172a88}`}</style>

      {/* HEADER */}
      <div style={{ background:"linear-gradient(135deg,#0a1628,#0f2040)",borderBottom:"1px solid #1e3a5f",padding:"14px 24px",display:"flex",alignItems:"center",gap:16,position:"sticky",top:0,zIndex:100,boxShadow:"0 4px 20px #00000088" }}>
        <div style={{ width:38,height:38,borderRadius:10,background:"linear-gradient(135deg,#0ea5e9,#0284c7)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0 }}>🏥</div>
        <div>
          <div style={{ fontWeight:800,fontSize:16,letterSpacing:0.5,color:"#f1f5f9" }}>MediControl</div>
          <div style={{ fontSize:11,color:"#0ea5e9",letterSpacing:1 }}>SISTEMA DE GESTÃO HOSPITALAR</div>
        </div>
        <div style={{ marginLeft:"auto",display:"flex",gap:6 }}>
          <span style={{ fontSize:11,color:"#22c55e",background:"#22c55e11",border:"1px solid #22c55e33",padding:"4px 12px",borderRadius:20 }}>● ONLINE</span>
          <span style={{ fontSize:11,color:"#94a3b8",padding:"4px 12px" }}>{dataHoje()} {hora()}</span>
        </div>
      </div>

      {/* ABAS */}
      <div style={{ background:"#0a1628",borderBottom:"1px solid #1e3a5f",padding:"0 24px",display:"flex",gap:4,overflowX:"auto" }}>
        {abas.map(a=>(
          <button key={a.id} onClick={()=>setAba(a.id)} style={{ background:"none",border:"none",color:aba===a.id?"#0ea5e9":"#64748b",padding:"14px 18px",cursor:"pointer",fontSize:13,fontWeight:aba===a.id?700:400,borderBottom:aba===a.id?"2px solid #0ea5e9":"2px solid transparent",whiteSpace:"nowrap",transition:"all .2s" }}>
            {a.label}
          </button>
        ))}
      </div>

      <div style={{ padding:"24px",maxWidth:1400,margin:"0 auto" }}>

        {/* ═══════════ DASHBOARD ═══════════ */}
        {aba==="dashboard" && (
          <div style={{ display:"flex",flexDirection:"column",gap:24 }}>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:16 }}>
              <KpiCard icone="🏥" titulo="Taxa de Ocupação" valor={`${taxaOcupacao}%`} sub={`${leitosOcupados} de ${totalLeitos} leitos`} cor="#0ea5e9" pct={taxaOcupacao} />
              <KpiCard icone="🚨" titulo="Fila de Espera"   valor={dados.pacientes.length} sub={`${filaEmergencia} emergência(s)`} cor="#ef4444" />
              <KpiCard icone="👥" titulo="Equipe Presente"  valor={presentesHoje} sub={`de ${dados.funcionarios.length} cadastrados`} cor="#22c55e" />
              <KpiCard icone="💊" titulo="Itens Críticos"   valor={criticos} sub="estoque abaixo do mínimo" cor={criticos>0?"#f97316":"#22c55e"} />
            </div>

            {/* Resumo por prioridade */}
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
              <div style={{ background:"#0f172a",border:"1px solid #1e3a5f",borderRadius:14,padding:20 }}>
                <div style={{ fontWeight:700,marginBottom:16,color:"#f1f5f9" }}>🚦 Fila por Prioridade</div>
                {PRIORIDADES.map((p,i)=>{
                  const n = dados.pacientes.filter(x=>x.prioridade===i).length;
                  return (
                    <div key={i} style={{ display:"flex",alignItems:"center",gap:10,marginBottom:10 }}>
                      <div style={{ width:10,height:10,borderRadius:"50%",background:p.cor,flexShrink:0,boxShadow:`0 0 6px ${p.cor}` }} />
                      <span style={{ flex:1,fontSize:13,color:"#94a3b8" }}>{p.label}</span>
                      <div style={{ height:6,flex:2,background:"#1e293b",borderRadius:4,overflow:"hidden" }}>
                        <div style={{ height:"100%",width:`${Math.min(100,(n/Math.max(1,dados.pacientes.length))*100)}%`,background:p.cor,borderRadius:4,transition:"width .5s" }} />
                      </div>
                      <span style={{ fontSize:13,fontWeight:700,color:p.cor,minWidth:20,textAlign:"right" }}>{n}</span>
                    </div>
                  );
                })}
              </div>

              <div style={{ background:"#0f172a",border:"1px solid #1e3a5f",borderRadius:14,padding:20 }}>
                <div style={{ fontWeight:700,marginBottom:16,color:"#f1f5f9" }}>🛏️ Leitos por Setor</div>
                {[...new Set(dados.leitos.map(l=>l.setor))].map(setor=>{
                  const total = dados.leitos.filter(l=>l.setor===setor).length;
                  const ocup  = dados.leitos.filter(l=>l.setor===setor&&l.status==="Ocupado").length;
                  const pct   = Math.round((ocup/total)*100);
                  return (
                    <div key={setor} style={{ display:"flex",alignItems:"center",gap:10,marginBottom:10 }}>
                      <span style={{ flex:1,fontSize:12,color:"#94a3b8" }}>{setor}</span>
                      <div style={{ height:6,flex:2,background:"#1e293b",borderRadius:4,overflow:"hidden" }}>
                        <div style={{ height:"100%",width:`${pct}%`,background:pct>80?"#ef4444":pct>50?"#eab308":"#22c55e",borderRadius:4,transition:"width .5s" }} />
                      </div>
                      <span style={{ fontSize:11,color:"#64748b",minWidth:50,textAlign:"right" }}>{ocup}/{total}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Alertas */}
            {(criticos > 0 || filaEmergencia > 0) && (
              <div style={{ background:"#0f172a",border:"1px solid #ef444433",borderRadius:14,padding:20 }}>
                <div style={{ fontWeight:700,marginBottom:12,color:"#ef4444" }}>⚠️ Alertas Críticos</div>
                <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
                  {filaEmergencia > 0 && <div style={{ fontSize:13,color:"#fca5a5",background:"#ef444411",padding:"8px 14px",borderRadius:8,borderLeft:"3px solid #ef4444" }}>🚨 {filaEmergencia} paciente(s) em EMERGÊNCIA aguardando atendimento imediato</div>}
                  {dados.estoque.filter(e=>e.qtd<=e.minimo).map(e=>(
                    <div key={e.id} style={{ fontSize:13,color:"#fdba74",background:"#f9731611",padding:"8px 14px",borderRadius:8,borderLeft:"3px solid #f97316" }}>💊 {e.nome}: apenas {e.qtd} {e.unidade} (mínimo: {e.minimo})</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══════════ TRIAGEM ═══════════ */}
        {aba==="triagem" && (
          <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12 }}>
              <div>
                <div style={{ fontSize:20,fontWeight:800,color:"#f1f5f9" }}>Fila de Triagem</div>
                <div style={{ fontSize:13,color:"#64748b" }}>{dados.pacientes.length} paciente(s) na fila</div>
              </div>
              <button onClick={()=>setModal("novoPaciente")} style={{ ...btnPrimary,width:"auto",padding:"10px 20px",display:"flex",alignItems:"center",gap:8 }}>+ Novo Paciente</button>
            </div>

            {/* Legenda */}
            <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
              {PRIORIDADES.map((p,i)=>(
                <span key={i} style={{ fontSize:11,background:p.cor+"22",color:p.cor,padding:"4px 12px",borderRadius:20,border:`1px solid ${p.cor}44` }}>{p.label} — {p.tempo}</span>
              ))}
            </div>

            <div style={{ background:"#0f172a",border:"1px solid #1e3a5f",borderRadius:14,overflow:"hidden" }}>
              <table style={{ width:"100%",borderCollapse:"collapse" }}>
                <thead>
                  <tr style={{ background:"#0a1628" }}>
                    {["ID","Paciente","Idade","Queixa","Prioridade","Entrada","Setor","Status","Ações"].map(h=>(
                      <th key={h} style={thStyle}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...dados.pacientes].sort((a,b)=>a.prioridade-b.prioridade).map(p=>(
                    <tr key={p.id} style={{ borderLeft:`3px solid ${PRIORIDADES[p.prioridade].cor}` }}>
                      <td style={{...tdStyle,fontFamily:"monospace",fontSize:12,color:"#64748b"}}>{p.id}</td>
                      <td style={{...tdStyle,fontWeight:600,color:"#f1f5f9"}}>{p.nome}</td>
                      <td style={tdStyle}>{p.idade}</td>
                      <td style={{...tdStyle,maxWidth:180}}>{p.queixa}</td>
                      <td style={tdStyle}><span style={{ fontSize:11,background:PRIORIDADES[p.prioridade].cor+"22",color:PRIORIDADES[p.prioridade].cor,padding:"3px 10px",borderRadius:20,fontWeight:600 }}>{PRIORIDADES[p.prioridade].label}</span></td>
                      <td style={tdStyle}>{p.entrada}</td>
                      <td style={tdStyle}>{p.setor}</td>
                      <td style={tdStyle}><Badge texto={p.status} /></td>
                      <td style={tdStyle}>
                        <button onClick={()=>darAltaPaciente(p.id)} style={{ background:"#22c55e22",color:"#22c55e",border:"1px solid #22c55e44",borderRadius:6,padding:"4px 10px",cursor:"pointer",fontSize:12 }}>Alta</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {dados.pacientes.length===0 && <div style={{ textAlign:"center",padding:40,color:"#64748b" }}>Nenhum paciente na fila</div>}
            </div>
          </div>
        )}

        {/* ═══════════ LEITOS ═══════════ */}
        {aba==="leitos" && (
          <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12 }}>
              <div>
                <div style={{ fontSize:20,fontWeight:800,color:"#f1f5f9" }}>Controle de Leitos</div>
                <div style={{ fontSize:13,color:"#64748b" }}>{leitosOcupados}/{totalLeitos} ocupados — {taxaOcupacao}% de ocupação</div>
              </div>
              <button onClick={()=>setModal("novoLeito")} style={{ ...btnPrimary,width:"auto",padding:"10px 20px" }}>+ Novo Leito</button>
            </div>

            <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
              {[["Disponível","#22c55e"],["Ocupado","#ef4444"],["Limpeza","#eab308"],["Reservado","#8b5cf6"]].map(([s,c])=>(
                <span key={s} style={{ fontSize:11,background:c+"22",color:c,padding:"4px 12px",borderRadius:20 }}>● {s}: {dados.leitos.filter(l=>l.status===s).length}</span>
              ))}
            </div>

            {SETORES.filter(s=>dados.leitos.some(l=>l.setor===s)).map(setor=>(
              <div key={setor} style={{ background:"#0f172a",border:"1px solid #1e3a5f",borderRadius:14,overflow:"hidden" }}>
                <div style={{ padding:"14px 18px",background:"#0a1628",fontWeight:700,color:"#0ea5e9",fontSize:14,display:"flex",justifyContent:"space-between" }}>
                  <span>{setor}</span>
                  <span style={{ fontSize:12,color:"#64748b",fontWeight:400 }}>{dados.leitos.filter(l=>l.setor===setor&&l.status==="Ocupado").length}/{dados.leitos.filter(l=>l.setor===setor).length} ocupados</span>
                </div>
                <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:12,padding:16 }}>
                  {dados.leitos.filter(l=>l.setor===setor).map(l=>{
                    const cores = { "Disponível":"#22c55e","Ocupado":"#ef4444","Limpeza":"#eab308","Reservado":"#8b5cf6" };
                    const cor = cores[l.status]||"#64748b";
                    return (
                      <div key={l.id} style={{ background:"#0a1628",border:`1px solid ${cor}44`,borderRadius:10,padding:14,borderTop:`3px solid ${cor}` }}>
                        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8 }}>
                          <span style={{ fontWeight:700,color:"#f1f5f9" }}>Leito {l.numero}</span>
                          <Badge texto={l.status} />
                        </div>
                        {l.paciente && <div style={{ fontSize:12,color:"#94a3b8",marginBottom:4 }}>👤 {l.paciente}</div>}
                        {l.entrada && <div style={{ fontSize:11,color:"#64748b" }}>Entrada: {l.entrada}</div>}
                        <select value={l.status} onChange={e=>alterarLeito(l.id,"status",e.target.value)} style={{ ...selectStyle,marginTop:10,fontSize:12,padding:"5px 8px" }}>
                          {["Disponível","Ocupado","Limpeza","Reservado"].map(s=><option key={s}>{s}</option>)}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ═══════════ ESCALA ═══════════ */}
        {aba==="escala" && (
          <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12 }}>
              <div>
                <div style={{ fontSize:20,fontWeight:800,color:"#f1f5f9" }}>Escala de Funcionários</div>
                <div style={{ fontSize:13,color:"#64748b" }}>{dados.funcionarios.length} cadastrados — {presentesHoje} presentes hoje</div>
              </div>
              <button onClick={()=>setModal("novoFuncionario")} style={{ ...btnPrimary,width:"auto",padding:"10px 20px" }}>+ Novo Funcionário</button>
            </div>

            <div style={{ background:"#0f172a",border:"1px solid #1e3a5f",borderRadius:14,overflow:"hidden" }}>
              <table style={{ width:"100%",borderCollapse:"collapse" }}>
                <thead>
                  <tr style={{ background:"#0a1628" }}>
                    {["ID","Nome","Cargo","Setor","Turno","Status","Alterar Status"].map(h=><th key={h} style={thStyle}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {dados.funcionarios.filter(f=>f.nome.toLowerCase().includes(busca.toLowerCase())||busca==="").map(f=>(
                    <tr key={f.id}>
                      <td style={{...tdStyle,fontFamily:"monospace",fontSize:12,color:"#64748b"}}>{f.id}</td>
                      <td style={{...tdStyle,fontWeight:600,color:"#f1f5f9"}}>{f.nome}</td>
                      <td style={tdStyle}>{f.cargo}</td>
                      <td style={tdStyle}>{f.setor}</td>
                      <td style={{...tdStyle,fontSize:12,color:"#94a3b8"}}>{f.turno}</td>
                      <td style={tdStyle}><Badge texto={f.status} /></td>
                      <td style={tdStyle}>
                        <select value={f.status} onChange={e=>alterarStatus(f.id,e.target.value)} style={{ ...selectStyle,fontSize:12,padding:"4px 8px",width:"auto" }}>
                          {["Presente","Ausente","Folga"].map(s=><option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ═══════════ ESTOQUE ═══════════ */}
        {aba==="estoque" && (
          <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12 }}>
              <div>
                <div style={{ fontSize:20,fontWeight:800,color:"#f1f5f9" }}>Estoque de Materiais</div>
                <div style={{ fontSize:13,color:"#64748b" }}>{dados.estoque.length} itens — {criticos} abaixo do mínimo</div>
              </div>
              <div style={{ display:"flex",gap:10 }}>
                <input placeholder="Buscar item..." value={busca} onChange={e=>setBusca(e.target.value)} style={{ ...inputStyle,width:200 }} />
                <button onClick={()=>setModal("novoItem")} style={{ ...btnPrimary,width:"auto",padding:"10px 20px" }}>+ Novo Item</button>
              </div>
            </div>

            <div style={{ background:"#0f172a",border:"1px solid #1e3a5f",borderRadius:14,overflow:"hidden" }}>
              <table style={{ width:"100%",borderCollapse:"collapse" }}>
                <thead>
                  <tr style={{ background:"#0a1628" }}>
                    {["ID","Nome","Categoria","Qtd Atual","Mínimo","Unidade","Validade","Status","Ajustar"].map(h=><th key={h} style={thStyle}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {dados.estoque.filter(e=>e.nome.toLowerCase().includes(busca.toLowerCase())||busca==="").map(e=>{
                    const critico = e.qtd <= e.minimo;
                    const baixo   = e.qtd <= e.minimo * 1.5 && !critico;
                    return (
                      <tr key={e.id} style={{ borderLeft:`3px solid ${critico?"#ef4444":baixo?"#eab308":"#22c55e"}` }}>
                        <td style={{...tdStyle,fontFamily:"monospace",fontSize:12,color:"#64748b"}}>{e.id}</td>
                        <td style={{...tdStyle,fontWeight:600,color:"#f1f5f9"}}>{e.nome}</td>
                        <td style={tdStyle}><span style={{ fontSize:11,background:"#3b82f622",color:"#3b82f6",padding:"2px 8px",borderRadius:20 }}>{e.categoria}</span></td>
                        <td style={{...tdStyle,fontWeight:700,color:critico?"#ef4444":baixo?"#eab308":"#22c55e",fontSize:16}}>{e.qtd}</td>
                        <td style={{...tdStyle,color:"#64748b"}}>{e.minimo}</td>
                        <td style={tdStyle}>{e.unidade}</td>
                        <td style={tdStyle}>{e.validade}</td>
                        <td style={tdStyle}><Badge texto={critico?"Crítico":baixo?"Baixo":"Normal"} cor={critico?"#ef4444":baixo?"#eab308":"#22c55e"} /></td>
                        <td style={tdStyle}>
                          <div style={{ display:"flex",gap:6,alignItems:"center" }}>
                            <button onClick={()=>ajustarEstoque(e.id,-1)} style={{ background:"#ef444422",color:"#ef4444",border:"1px solid #ef444444",borderRadius:6,width:28,height:28,cursor:"pointer",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center" }}>−</button>
                            <button onClick={()=>ajustarEstoque(e.id,10)} style={{ background:"#22c55e22",color:"#22c55e",border:"1px solid #22c55e44",borderRadius:6,width:28,height:28,cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center" }}>+</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ═══════════ MODAIS ═══════════ */}
      {modal==="novoPaciente" && (
        <Modal titulo="Novo Paciente" onClose={fecharModal}>
          <Campo label="Nome Completo"><input style={inputStyle} placeholder="Ex: Maria Silva" onChange={e=>setF("nome",e.target.value)} /></Campo>
          <Campo label="Idade"><input style={inputStyle} type="number" placeholder="Ex: 45" onChange={e=>setF("idade",e.target.value)} /></Campo>
          <Campo label="Queixa Principal"><input style={inputStyle} placeholder="Descreva o motivo" onChange={e=>setF("queixa",e.target.value)} /></Campo>
          <Campo label="Prioridade (Protocolo Manchester)">
            <select style={selectStyle} onChange={e=>setF("prioridade",e.target.value)}>
              {PRIORIDADES.map((p,i)=><option key={i} value={i}>{p.label} — {p.tempo}</option>)}
            </select>
          </Campo>
          <Campo label="Setor">
            <select style={selectStyle} onChange={e=>setF("setor",e.target.value)}>
              {SETORES.map(s=><option key={s}>{s}</option>)}
            </select>
          </Campo>
          <button onClick={adicionarPaciente} style={btnPrimary}>Registrar Paciente</button>
        </Modal>
      )}

      {modal==="novoLeito" && (
        <Modal titulo="Novo Leito" onClose={fecharModal}>
          <Campo label="Setor">
            <select style={selectStyle} onChange={e=>setF("setor",e.target.value)}>
              {SETORES.map(s=><option key={s}>{s}</option>)}
            </select>
          </Campo>
          <Campo label="Número do Leito"><input style={inputStyle} placeholder="Ex: 05" onChange={e=>setF("numero",e.target.value)} /></Campo>
          <button onClick={adicionarLeito} style={btnPrimary}>Cadastrar Leito</button>
        </Modal>
      )}

      {modal==="novoFuncionario" && (
        <Modal titulo="Novo Funcionário" onClose={fecharModal}>
          <Campo label="Nome Completo"><input style={inputStyle} placeholder="Ex: Dr. João Silva" onChange={e=>setF("nome",e.target.value)} /></Campo>
          <Campo label="Cargo">
            <select style={selectStyle} onChange={e=>setF("cargo",e.target.value)}>
              {CARGOS.map(c=><option key={c}>{c}</option>)}
            </select>
          </Campo>
          <Campo label="Setor">
            <select style={selectStyle} onChange={e=>setF("setor",e.target.value)}>
              {SETORES.map(s=><option key={s}>{s}</option>)}
            </select>
          </Campo>
          <Campo label="Turno">
            <select style={selectStyle} onChange={e=>setF("turno",e.target.value)}>
              {TURNOS.map(t=><option key={t}>{t}</option>)}
            </select>
          </Campo>
          <button onClick={adicionarFuncionario} style={btnPrimary}>Cadastrar Funcionário</button>
        </Modal>
      )}

      {modal==="novoItem" && (
        <Modal titulo="Novo Item de Estoque" onClose={fecharModal}>
          <Campo label="Nome do Item"><input style={inputStyle} placeholder="Ex: Dipirona 500mg" onChange={e=>setF("nome",e.target.value)} /></Campo>
          <Campo label="Categoria"><input style={inputStyle} placeholder="Ex: Analgésico" onChange={e=>setF("categoria",e.target.value)} /></Campo>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            <Campo label="Quantidade"><input style={inputStyle} type="number" placeholder="Ex: 200" onChange={e=>setF("qtd",e.target.value)} /></Campo>
            <Campo label="Estoque Mínimo"><input style={inputStyle} type="number" placeholder="Ex: 50" onChange={e=>setF("minimo",e.target.value)} /></Campo>
          </div>
          <Campo label="Unidade"><input style={inputStyle} placeholder="Ex: comprimidos" onChange={e=>setF("unidade",e.target.value)} /></Campo>
          <Campo label="Validade"><input style={inputStyle} type="month" onChange={e=>setF("validade",e.target.value)} /></Campo>
          <button onClick={adicionarItem} style={btnPrimary}>Cadastrar Item</button>
        </Modal>
      )}
    </div>
  );
}
