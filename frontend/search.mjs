export function debounce(fn,delay=300){let timer;function schedule(value){clearTimeout(timer);timer=setTimeout(()=>fn(value),delay)}schedule.cancel=()=>clearTimeout(timer);return schedule;}
export function searchParams(filters,page){const p=new URLSearchParams({page:String(page)});for(const [key,value] of Object.entries(filters))if(String(value))p.set(key,String(value));return p;}
