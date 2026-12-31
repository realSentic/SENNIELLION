const http=require('node:http'),fs=require('node:fs')
const handler=require('./api/judge.js')
process.env.SENNIELLION_PORT ||= '4832'
const port=Number(process.env.SENNIELLION_PORT)
const origin='http://127.0.0.1:'+port
if(!process.env.GEMINI_API_KEY){console.error('Use Play.cmd to enter your Gemini key.');process.exit(1)}
http.createServer(async(req,res)=>{
 const fail=()=>{res.writeHead(404);res.end('{}')}
 if(req.headers.host!=='127.0.0.1:'+port)return fail()
 if(req.url==='/api/judge'){
   if(req.headers.origin!==origin||!(Number(req.headers['content-length'])<=1024))return fail()
   try{
     let raw='';req.setEncoding('utf8')
     for await(const chunk of req)raw+=chunk
     req.body=JSON.parse(raw)
     return await handler(req,res)
   }catch{return fail()}
 }
 const f=req.url==='/'?'index.html':req.url.slice(1)
 if(!/^(index\.html|game\.js|sea\.js|style\.css|content\.js|[\w-]+\.(?:jpg|jpeg|png|webp))$/.test(f))return fail()
 fs.readFile(__dirname+'/'+f,(err,data)=>{
 if(err)return fail()
 res.setHeader('Content-Type',f.endsWith('.css')?'text/css':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'image/'+f.split('.').pop().replace(/^jpg$/,'jpeg'));res.end(data)
 })
 }).listen(port,'127.0.0.1',()=>{
 console.log('SENNIELLION is ready at '+origin)
 if(process.argv.includes('--open')){
   const {spawn}=require('node:child_process')
   spawn('explorer.exe',[origin],{windowsHide:true,env:{...process.env,GEMINI_API_KEY:''}}).on('error',()=>console.log('Open '+origin+' in your browser.'))
 }
})
