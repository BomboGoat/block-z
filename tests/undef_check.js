/* needs eslint@8 + globals@13 installed in $LINT_DIR (default /workspace/lint). Fails (exit 1) if any identifier is used but defined nowhere. */
/* node undef_check.js <repo>: classic-script globals shared across js/*.js; reports identifiers used but never defined anywhere. */
const fs=require("fs"),path=require("path");const {Linter}=require((process.env.LINT_DIR||"/workspace/lint")+"/node_modules/eslint");const espree=require((process.env.LINT_DIR||"/workspace/lint")+"/node_modules/espree");const globals=require((process.env.LINT_DIR||"/workspace/lint")+"/node_modules/globals");
const repo=process.argv[2];const dir=path.join(repo,"js");
const html=fs.readFileSync(path.join(repo,"index.html"),"utf8");
const files=[...html.matchAll(/src="(js\/[^"?]+)/g)].map(m=>m[1]);
const all=fs.readdirSync(dir).filter(f=>f.endsWith(".js")).map(f=>"js/"+f);
const extra=all.filter(f=>!files.includes(f));
const G={};
function walk(n,fn){if(!n||typeof n.type!=="string")return;fn(n);for(const k in n){if(k==="parent")continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>x&&typeof x.type==="string"&&walk(x,fn));else if(v&&typeof v.type==="string")walk(v,fn);}}
const src={};
for(const f of [...files,"sw.js"]){const code=fs.readFileSync(path.join(repo,f),"utf8");src[f]=code;const ast=espree.parse(code,{ecmaVersion:2022,sourceType:"script"});
  for(const st of ast.body){if(st.type==="FunctionDeclaration")G[st.id.name]=1;if(st.type==="VariableDeclaration")st.declarations.forEach(d=>walk(d.id,n=>{if(n.type==="Identifier")G[n.name]=1;}));if(st.type==="ClassDeclaration")G[st.id.name]=1;}
  walk(ast,n=>{if(n.type==="AssignmentExpression"&&n.left.type==="MemberExpression"&&n.left.object.type==="Identifier"&&(n.left.object.name==="window"||n.left.object.name==="self"||n.left.object.name==="globalThis")&&!n.left.computed)G[n.left.property.name]=1;});}
/* implicit globals: plain assignment to an undeclared name (sloppy mode) counts as a definition, but report them separately */
const linter=new Linter();const cfgG=Object.assign({},globals.es2021,globals.browser,globals.serviceworker);Object.keys(G).forEach(k=>cfgG[k]="writable");
const out=[];
for(const f of [...files,"sw.js"]){const msgs=linter.verify(src[f],{parserOptions:{ecmaVersion:2022,sourceType:"script"},globals:cfgG,rules:{"no-undef":2}});
  msgs.forEach(m=>out.push({f,line:m.line,col:m.column,msg:m.message}));}
/* names that are only ever assigned (implicit globals) are defined at runtime; separate them from reads-only */
const assigned={};for(const f of files){const ast=espree.parse(src[f],{ecmaVersion:2022,sourceType:"script"});walk(ast,n=>{if(n.type==="AssignmentExpression"&&n.left.type==="Identifier")assigned[n.left.name]=(assigned[n.left.name]||0)+1;});}
const byName={};out.forEach(o=>{const nm=(o.msg.match(/'([^']+)'/)||[])[1];(byName[nm]=byName[nm]||[]).push(o.f+":"+o.line+":"+o.col);});
const report=Object.keys(byName).sort().map(nm=>({name:nm,implicitGlobalAssigned:!!assigned[nm],uses:byName[nm]}));
console.log(JSON.stringify({files:files.length,notInIndex:extra,globals:Object.keys(G).length,undefined:report},null,1));
if(JSON.parse(JSON.stringify(report)).length)process.exitCode=1;
