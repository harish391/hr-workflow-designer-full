import React, {useRef, forwardRef, useImperativeHandle} from 'react'

const Canvas = forwardRef(({nodes, setNodes, edges, setEdges, selected, setSelected, activeNodeId, activeEdgeId}, ref) => {
  const wrapperRef = useRef(null)
  const idRef = useRef(200)

  useImperativeHandle(ref, ()=>({ getRect:()=>wrapperRef.current.getBoundingClientRect() }),[])

  function onDrop(e){
    e.preventDefault()
    const type = e.dataTransfer.getData('node/type')
    if(!type) return
    const rect = wrapperRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const newNode = {id:'n'+(idRef.current++), type, x, y, title: type.charAt(0).toUpperCase()+type.slice(1), meta:{}}
    setNodes(ns=>[...ns,newNode])
  }
  function onDragOver(e){ e.preventDefault() }

  function startDragNode(e, node){
    const startX = e.clientX
    const startY = e.clientY
    const origX = node.x
    const origY = node.y
    function onMove(ev){
      const dx = ev.clientX - startX
      const dy = ev.clientY - startY
      setNodes(ns=>ns.map(n=>n.id===node.id?{...n,x:origX+dx,y:origY+dy}:n))
    }
    function onUp(){
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  function onNodeClick(e,node){
    e.stopPropagation()
    if(e.shiftKey){
      const start = window.__edge_start__
      if(start && start!==node.id){
        setEdges(es=>[...es,{id:'e'+Date.now(), source:start, target:node.id}])
        window.__edge_start__ = null
      } else {
        window.__edge_start__ = node.id
      }
    } else {
      setSelected(node)
    }
  }

  function renderEdges(){
    return edges.map(e=>{
      const s = nodes.find(n=>n.id===e.source)
      const t = nodes.find(n=>n.id===e.target)
      if(!s || !t) return null
      const x1 = s.x + 130
      const y1 = s.y + 24
      const x2 = t.x + 10
      const y2 = t.y + 24
      const path = `M ${x1} ${y1} C ${x1+60} ${y1} ${x2-60} ${y2} ${x2} ${y2}`
      const isActive = activeEdgeId === e.id
      return <path key={e.id} className={`edge ${isActive? 'active' : ''}`} d={path} stroke="#06b6d4" strokeWidth="2" fill="none" markerEnd="url(#arrow)"/>
    })
  }

  return (
    <div className='canvas-area' ref={wrapperRef} onDrop={onDrop} onDragOver={onDragOver} onClick={()=>setSelected(null)}>
      <svg className='edges'>
        <defs>
          <marker id="arrow" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto">
            <path d="M0,0 L0,10 L10,5 z" fill="#06b6d4" />
          </marker>
        </defs>
        {renderEdges()}
      </svg>

      {nodes.map(n=>{
        const isActive = activeNodeId === n.id
        const metaShort = n.type==='approval' ? (n.meta?.outcome || 'approve') : (n.type==='automated' ? (n.meta?.action || '') : (n.meta?.description? 'desc' : ''))
        return (
          <div key={n.id} className={`node ${isActive ? 'active' : ''}`} style={{left:n.x, top:n.y}} onMouseDown={(e)=>startDragNode(e,n)} onClick={(ev)=>onNodeClick(ev,n)}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
              <div><span className='handle'/> <strong className='title'>{n.title}</strong></div>
              <div className='small'>{n.type}</div>
            </div>
            <div className='small'>ID: {n.id} {metaShort ? ' • '+metaShort : ''}</div>
          </div>
        )
      })}
    </div>
  )
})
export default Canvas
