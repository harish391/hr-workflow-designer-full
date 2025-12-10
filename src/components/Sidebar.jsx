import React from 'react'
const types = [
  {type:'start', label:'Start'},
  {type:'task', label:'Task'},
  {type:'approval', label:'Approval'},
  {type:'automated', label:'Automated'},
  {type:'end', label:'End'}
]
export default function Sidebar(){
  function onDragStart(e, t){
    e.dataTransfer.setData('node/type', t)
    e.dataTransfer.effectAllowed='copy'
  }
  return (
    <div>
      {types.map(t=>(
        <div key={t.type} className='node-type' draggable onDragStart={(e)=>onDragStart(e,t.type)}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <strong>{t.label}</strong>
            <div className='small'>{t.type}</div>
          </div>
          <div className='small'>drag to canvas</div>
        </div>
      ))}
      <div style={{marginTop:8}} className='small'>Tip: Shift+click to create connections (first click selects source).</div>
    </div>
  )
}
