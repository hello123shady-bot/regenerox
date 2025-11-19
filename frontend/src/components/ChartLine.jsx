import React from 'react'
import { Line } from 'react-chartjs-2'
import { Chart, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
Chart.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend)

export default function ChartLine({labels, dataSet, label}){
  const data = {
    labels: labels || dataSet.map((_,i)=>i+1),
    datasets: [{ label: label||'Series', data: dataSet, borderColor:'#60a5fa', backgroundColor:'rgba(96,165,250,0.12)', tension:0.3 }]
  }
  return (
    <div className='card'>
      <Line data={data} />
    </div>
  )
}
