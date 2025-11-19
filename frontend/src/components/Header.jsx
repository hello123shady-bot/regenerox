import React from 'react'
import { FiSearch, FiUser } from 'react-icons/fi'

export default function Header({view, setView}){
  const navItems = [
    {key:'map', label:'Map'},
    {key:'dashboard', label:'Dashboard'},
    {key:'chat', label:'Chat'},
    {key:'upload', label:'Upload'},
  ];

  return (
    <header className='app-header'>
      <div className='flex items-center gap-3'>
        <div className='app-title'>RegeneraX</div>
        <div className='small'>The Intelligence of Living Cities</div>
      </div>

      <nav className='hidden md:flex items-center gap-2 header-nav'>
        {navItems.map(n=> (
          <button key={n.key} onClick={()=>setView && setView(n.key)} className={`nav-button ${view===n.key? 'active':''}`}>{n.label}</button>
        ))}
      </nav>

      <div className='flex items-center gap-3'>
        <div className='flex items-center gap-2 card' style={{padding:'6px 10px'}}>
          <FiSearch />
          <input placeholder='Search city, building...' className='bg-transparent border-none outline-none text-sm' />
        </div>
        <div className='p-1 rounded bg-white/5'><FiUser /></div>
      </div>
    </header>
  )
}
