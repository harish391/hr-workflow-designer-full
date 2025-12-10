import React, {useState, useRef, useEffect} from 'react'
import Sidebar from './components/Sidebar'
import Canvas from './components/Canvas'

const AUTOMATIONS = [
  { id: 'send_email', label: 'Send Email', params: ['to','subject'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template','recipient'] }
]

export default function App(){
  const [selected, setSelected] = useState(null)
  const [nodes, setNodes] = useState([])
  const [edges, setEdges] = useState([])
  const [activeNodeId, setActiveNodeId] = useState(null)
  const [activeEdgeId, setActiveEdgeId] = useState(null)
  const [log, setLog] = useState([])
  const canvasRef = useRef(null)

  useEffect(()=>{
    if(nodes.length===0){
      setNodes([{id:'n1', type:'start', x:80, y:40, title:'Start', meta:{}}])
    }
  },[])

  function outgoingEdge(nodeId){
    return edges.find(e=>e.source===nodeId)
  }

  function computePath(){
    let start = nodes.find(n=>n.type==='start' || /start/i.test(n.title))
    if(!start && nodes.length) start = nodes[0]
    if(!start) return []
    const order = []
    const visited = new Set()
    let cur = start
    visited.add(cur.id)
    order.push({type:'node', id:cur.id, label:cur.title})
    for(let i=0;i<200;i++){
      const out = outgoingEdge(cur.id)
      if(!out) break
      const next = nodes.find(n=>n.id===out.target)
      if(!next) break
      order.push({type:'edge', id:out.id, source:out.source, target:out.target})
      if(visited.has(next.id)) {
        order.push({type:'note', text:'Cycle detected — stopping.'})
        break
      }
      order.push({type:'node', id:next.id, label:next.title})
      visited.add(next.id)
      cur = next
    }
    return order
  }

  function runSimulation(){
    const path = computePath()
    if(path.length===0){
      setLog(['No nodes to simulate'])
      return
    }
    setLog(['Simulation started'])
    setActiveNodeId(null)
    setActiveEdgeId(null)
    const newLog = []

    let delay = 400
    for(let i=0;i<path.length;i++){
      const item = path[i]
      if(item.type==='node'){
        setTimeout(((nodeId, label)=>{
          return ()=>{ setActiveEdgeId(null); setActiveNodeId(nodeId);
            const node = nodes.find(n=>n.id===nodeId)
            if(node){
              if(node.type==='approval'){
                const outcome = node.meta?.outcome || 'approve'
                newLog.push(`Approval node "${label}" result: ${outcome.toUpperCase()}`)
              } else if(node.type==='automated'){
                const action = node.meta?.action || 'none'
                const params = node.meta?.params || {}
                newLog.push(`Automated node "${label}" executes: ${action} ${params && Object.keys(params).length? JSON.stringify(params): ''}`)
              } else {
                newLog.push(`Visiting node ${label}`)
              }
            } else {
              newLog.push(`Visiting node ${label}`)
            }
            setLog([...newLog])
          }
        })(item.id, item.label), delay)
        delay += 900
      } else if(item.type==='edge'){
        setTimeout(((edgeId)=>{
          return ()=>{ setActiveEdgeId(edgeId); newLog.push(`Traversing edge ${edgeId}`); setLog([...newLog]) }
        })(item.id), delay)
        delay += 600
      } else if(item.type==='note'){
        setTimeout(((txt)=>{
          return ()=>{ newLog.push(txt); setLog([...newLog]) }
        })(item.text), delay)
        delay += 200
      }
    }

    setTimeout(()=>{ setActiveEdgeId(null); setActiveNodeId(null); newLog.push('Simulation finished'); setLog([...newLog]) }, delay + 300)
  }

  function updateNode(next){
    setNodes(ns=>ns.map(n=>n.id===next.id?next:n))
    setSelected(next)
  }

  return (
    <div className='app'>
      <div className='sidebar'>
        <h3 style={{color:'#dff6fb'}}>HR Workflow Designer</h3>
        <p className='small'>Drag types into the canvas. Connect by Shift+click (source → target).</p>
        <Sidebar />
        <div style={{marginTop:12}}>
          <button className='btn' onClick={()=>{ const data={nodes,edges}; const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='workflow.json'; a.click(); URL.revokeObjectURL(url); }}>Export JSON</button>
          <button className='btn' onClick={()=>{
            const input = document.createElement('input'); input.type='file'; input.accept='application/json'; input.onchange=(ev)=>{ const f=ev.target.files[0]; if(!f) return; const reader=new FileReader(); reader.onload=(e)=>{ try{ const data=JSON.parse(e.target.result); if(Array.isArray(data.nodes) && Array.isArray(data.edges)){ setNodes(data.nodes); setEdges(data.edges);} else alert('Invalid file format.'); }catch(err){ alert('Invalid JSON'); } }; reader.readAsText(f); }; input.click();
          }}>Import JSON</button>
        </div>
      </div>

      <div className='canvas'>
        <Canvas nodes={nodes} setNodes={setNodes} edges={edges} setEdges={setEdges} selected={selected} setSelected={setSelected} ref={canvasRef} activeNodeId={activeNodeId} activeEdgeId={activeEdgeId}/>
      </div>

      <div className='panel'>
        <h4 style={{color:'#dff6fb'}}>Inspector</h4>
        {selected ? (
          <div>
            <label>Title</label>
            <input value={selected.title||''} onChange={(e)=>{ const next={...selected, title:e.target.value}; updateNode(next); }} />
            <label className='small'>Type: {selected.type}</label>
            <hr style={{borderColor:'rgba(255,255,255,0.03)',margin:'12px 0'}}/>
            {selected.type==='approval' && (
              <div>
                <label>Approval Outcome</label>
                <select value={selected.meta?.outcome || 'approve'} onChange={(e)=>{ const next={...selected, meta:{...selected.meta, outcome:e.target.value}}; updateNode(next); }}>
                  <option value='approve'>Approve</option>
                  <option value='reject'>Reject</option>
                </select>
                <label>Threshold (numeric)</label>
                <input type='number' value={selected.meta?.threshold || 1} onChange={(e)=>{ const next={...selected, meta:{...selected.meta, threshold:Number(e.target.value)}}; updateNode(next); }} />
              </div>
            )}
            {selected.type==='automated' && (
              <div>
                <label>Action</label>
                <select value={selected.meta?.action || ''} onChange={(e)=>{ const next={...selected, meta:{...selected.meta, action:e.target.value, params:{}}}; updateNode(next); }}>
                  <option value=''>-- choose --</option>
                  {AUTOMATIONS.map(a=>(<option key={a.id} value={a.id}>{a.label}</option>))}
                </select>
                {selected.meta?.action && (
                  <div>
                    <label className='small'>Params</label>
                    {AUTOMATIONS.find(a=>a.id===selected.meta.action)?.params.map(p=>(
                      <div key={p}>
                        <label>{p}</label>
                        <input value={(selected.meta?.params && selected.meta.params[p])||''} onChange={(e)=>{ const params={...selected.meta?.params||{}, [p]: e.target.value}; const next={...selected, meta:{...selected.meta, params}}; updateNode(next); }} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {['task','start','end'].includes(selected.type) && (
              <div>
                <label>Description</label>
                <textarea value={selected.meta?.description||''} onChange={(e)=>{ const next={...selected, meta:{...selected.meta, description:e.target.value}}; updateNode(next); }} />
              </div>
            )}
            <hr style={{borderColor:'rgba(255,255,255,0.03)',margin:'12px 0'}}/>
            <div>
              <h4 style={{color:'#dff6fb'}}>Run / Visualize</h4>
              <p className='small'>Click <strong>Run Simulation</strong> to animate the process from Start.</p>
              <button className='btn' onClick={runSimulation}>Run Simulation</button>
            </div>
          </div>
        ) : <div className='small'>Select a node to inspect</div>}
        <hr style={{borderColor:'rgba(255,255,255,0.03)',margin:'12px 0'}}/>
        <h5 style={{color:'#dff6fb'}}>Execution Log</h5>
        <div className='log-box'>
          {log.length===0 ? <div className='small'>No runs yet.</div> : log.map((l,i)=>(<div key={i}>• {l}</div>))}
        </div>
      </div>
    </div>
  )
}
