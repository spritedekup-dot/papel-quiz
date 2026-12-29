/* Build an offline teacher copy with no external dependencies. */
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
function build() {
  const scripts=[];
  const html=read('index.html')
    .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'\n</style>')
    .replace(/<script defer src="([a-z]+\.js)"><\/script>/g,(_,name)=>{
      const js=read(name);
      if(/<\/script/i.test(js))throw Error('Unexpected script end in '+name);
      scripts.push('<script>\n'+js+'\n</script>');
      return '';
    });
  if(scripts.length!==4||/<script src=|<link rel="stylesheet"/.test(html))throw Error('Check external assets before building.');
  return html.replace('</body>',()=>scripts.join('\n')+'\n<!--\n'+read('LICENSE')+'\n-->\n</body>');
}
if(require.main===module) {
  const target=path.resolve(process.argv[2]||'Papel-Quiz-Offline.html');
  if(target===path.join(__dirname,'index.html')||!target.endsWith('.html'))throw Error('Choose a separate HTML file.');
  fs.writeFileSync(target,build(),'utf8');
  console.log('Offline copy saved to '+target);
}
module.exports=build;
