import React, {useState} from 'react'
export default function UploadPage(){
  const [file,setFile]=useState(null);
  const [city,setCity]=useState('Bengaluru');
  async function submit(e){
    e.preventDefault();
    if(!file) return;
    const form = new FormData();
    form.append('file', file);
    form.append('cityName', city);
    form.append('layerName', file.name);
    const resp = await fetch('http://localhost:4000/api/upload',{method:'POST', body: form});
    const data = await resp.json();
    alert('Uploaded: '+(data.layer?data.layer.name:'ok'));
  }
  return (
    <div className='p-6'>
      <h3 className='text-2xl mb-4'>Upload GeoJSON / CSV</h3>
      <form onSubmit={submit} className='space-y-2'>
        <input value={city} onChange={e=>setCity(e.target.value)} className='p-2 border w-full' />
        <input type='file' onChange={e=>setFile(e.target.files[0])} />
        <button className='p-2 bg-green-600 text-white' type='submit'>Upload</button>
      </form>
    </div>
  )
}
