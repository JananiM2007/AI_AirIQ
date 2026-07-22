export default function Legend(){

return(

<div style={{
  

position:"absolute",

right:20,

bottom:20,

background:"white",

padding:15,

borderRadius:10,

zIndex:1000,

boxShadow:"0 0 10px rgba(0,0,0,.2)"

}}>

<b>AQI</b>

<div><span style={{color:"#00b050"}}>●</span> Good</div>

<div><span style={{color:"#92d050"}}>●</span> Satisfactory</div>

<div><span style={{color:"#ffff66"}}>●</span> Moderate</div>

<div><span style={{color:"#f4a142"}}>●</span> Poor</div>

<div><span style={{color:"#d7191c"}}>●</span> Severe</div>

</div>

);

}