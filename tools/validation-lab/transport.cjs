'use strict';
// Only the reviewed original request is fetched. Redirects never reach the browser.
async function relay(route,{stop,allowed}){
 const response=await route.fetch({maxRedirects:0,maxRetries:0,timeout:15000});
 const h=response.headers();
 if(response.status()>=300&&response.status()<400||h.location||h.refresh){await response.dispose();stop('redirect-response');return route.abort()}
 if(!allowed()){await response.dispose();return route.abort()}
 try{return await route.fulfill({response})}finally{await response.dispose()}
}
function permits(phase,kind){return kind==='loader'?['CONNECT','ARMED'].includes(phase):phase==='ARMED'}
module.exports={relay,permits};
