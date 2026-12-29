const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
document.querySelector("#go").onclick=async()=>{
  const r=document.querySelector("#r").value.trim(), a=document.querySelector("#a").value.trim();
  const salt=hex(crypto.getRandomValues(new Uint8Array(16)));
  const data=new TextEncoder().encode(`${r.toLowerCase()}:${a}:${salt}`);
  const commitment=hex(await crypto.subtle.digest("SHA-256",data));
  document.querySelector("#out").innerHTML=`Commitment: <code>${commitment}</code><br>Private receipt salt (give only to recipient): <code>${salt}</code>`;
};
