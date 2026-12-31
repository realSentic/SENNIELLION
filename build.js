const fs=require('node:fs')
fs.mkdirSync('dist',{recursive:true})
for(const file of fs.readdirSync('.')){
 if(['game.js','index.html','style.css','sea.js','content.js'].includes(file)||/^[a-z0-9_-]+\.(jpg|png|webp|jpeg)$/i.test(file))
   fs.copyFileSync(file,'dist/'+file)
}
