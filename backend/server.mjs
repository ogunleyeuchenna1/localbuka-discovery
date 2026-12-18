import express from 'express';
import {randomBytes,scrypt, timingSafeEqual,createHash} from 'node:crypto';
import {promisify} from 'node:util';
import {openDatabase} from './data.mjs';
import {pathToFileURL} from 'node:url';
const derive=promisify(scrypt);
const digest=value=>createHash('sha256').update(value).digest('hex');
function fail(status,message){throw Object.assign(new Error(message),{status});}
function number(value,min,max,integer=true){
  if(typeof value!=='string'||!value.trim()||!Number.isFinite(+value)||+value<min||+value>max||(integer&&!Number.isInteger(+value)))fail(400,'Invalid numeric value');
  return +value;
}
export function appFor(db){
  const app=express(); app.use(express.json({limit:'12kb'}));
  app.get('/api/restaurants',(req,res)=>{
    const q=req.query, clauses=[],args=[];
    const allowed=['q','cuisine','price','rating','diet','open','sort','page'];
    if(Object.entries(q).some(([k,v])=>!allowed.includes(k)||typeof v!=='string'||v.length>200))fail(400,'Invalid filter');
    function where(sql,...values){clauses.push(sql);args.push(...values);}
    if(q.q)where("instr(lower(name||' '||cuisine||' '||description), lower(?))>0",q.q);
    if(q.cuisine){const items=q.cuisine.split(',');where('cuisine IN ('+items.map(()=>'?').join(',')+')',...items);}
    if(q.price)where('price=?',number(q.price,1,4));
    if(q.rating)where('rating>=?',number(q.rating,0,5,false));
    if(q.diet)where('diet=?',q.diet);
    if(q.open!==undefined)where('open=?',number(q.open,0,1));
    const sorts={rating:'rating DESC',delivery:'minutes ASC',price:'price ASC'};
    const sort=q.sort??'rating';if(!Object.hasOwn(sorts,sort))fail(400,'Invalid sort');
    const page=number(q.page??'1',1,1000000);
    const rows=db.prepare('SELECT * FROM restaurants '+(clauses.length?'WHERE '+clauses.join(' AND '):'')+' ORDER BY '+sorts[sort]+',id LIMIT 13 OFFSET ?').all(...args,(page-1)*12);
    res.json({items:rows.slice(0,12),next:rows.length>12?page+1:null});
  });
  function restaurant(req){return db.prepare('SELECT * FROM restaurants WHERE id=?').get(number(req.params.id,1,2147483647))??fail(404,'Restaurant not found');}
  app.get('/api/restaurants/:id',(req,res)=>res.json({...restaurant(req),reviews:db.prepare('SELECT id,stars,comment FROM reviews WHERE restaurant=? ORDER BY id DESC').all(req.params.id)}));
  for(const action of ['signup','login'])app.post('/api/'+action,async(req,res)=>{
    const email=String(req.body?.email??'').trim().toLowerCase(),password=req.body?.password;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||typeof password!=='string'||password.length<8||password.length>128)fail(400,'Enter an email and a password of 8–128 characters');
    let user=db.prepare('SELECT * FROM users WHERE email=?').get(email);
    if(action==='signup'){
      const salt=randomBytes(16).toString('hex'),hash=(await derive(password,salt,64)).toString('hex');
      const insert=db.prepare('INSERT OR IGNORE INTO users(email,password) VALUES(?,?)').run(email,salt+'.'+hash);
      if(!insert.changes)fail(409,'Account already exists');user={id:insert.lastInsertRowid};
    }else{
      const [salt,hash]=(user?.password??'unused.'+'00'.repeat(64)).split('.');
      if(!timingSafeEqual(await derive(password,salt,64),Buffer.from(hash,'hex'))||!user)fail(401,'Check your email and password');
    }
    const token=randomBytes(32).toString('hex');db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(token),user.id,Date.now()+86400000);res.json({token});
  });
  app.post('/api/restaurants/:id/reviews',(req,res)=>{
    const user=db.prepare('SELECT user FROM sessions WHERE token=? AND expires>?').get(digest((req.get('authorization')??'').replace(/^Bearer /,'')),Date.now());
    if(!user)fail(401,'Please sign in to post your review');
    const place=restaurant(req),{stars,comment}=req.body??{};
    if(!Number.isInteger(stars)||stars<1||stars>5||typeof comment!=='string'||!comment.trim()||comment.length>1000)fail(400,'Choose 1–5 stars and write a comment of up to 1000 characters');
    const row=db.prepare('INSERT INTO reviews(restaurant,user,stars,comment) VALUES(?,?,?,?)').run(place.id,user.user,stars,comment.trim());res.status(201).json({id:row.lastInsertRowid,stars,comment:comment.trim()});
  });
  app.use(express.static('public'));app.use((err,req,res,next)=>res.status(err.status??500).json({error:err.status?err.message:'Server error'}));return app;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)appFor(openDatabase('discovery.sqlite')).listen(Number(process.env.PORT??4173),'127.0.0.1');
