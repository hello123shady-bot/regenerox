import React, {useState} from 'react'
export default function ChatPage(){
  const [messages,setMessages]=useState([]);
  const [text,setText]=useState('');
  async function send(){
    const resp = await fetch('http://localhost:4000/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:text}]})});
    const data = await resp.json();
    setMessages([...messages,{role:'user',content:text},{role:'assistant',content:data.reply||data}]);
    setText('');
  }
  return (
    <div className='p-6'>
      <h3 className='text-2xl mb-4'>Assistant</h3>
      <div className='mb-4 h-64 overflow-auto border p-2'>
        {messages.map((m,i)=>(<div key={i} className={'mb-2 '+(m.role==='user'?'text-right':'text-left')}>{m.content}</div>))}
      </div>
      <div className='flex gap-2'>
        <input className='flex-1 p-2 border' value={text} onChange={e=>setText(e.target.value)} />
        <button className='p-2 bg-blue-600 text-white' onClick={send}>Send</button>
      </div>
    </div>
  )
}
