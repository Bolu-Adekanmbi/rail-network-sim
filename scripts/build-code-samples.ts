import ts from 'typescript';
import fs from 'node:fs';

// Presentation only: print and tokenize real declarations without editing model source.
const specs={
 paperRoute:{file:'model.ts',names:['paperRoute']},
 paperMethods:{file:'paperModel.ts',names:['effectiveMass','gravityDemand','smallJourney']},
 scoreSmallPlan:{file:'paperModel.ts',names:['scoreSmallPlan']},
 rebuildSmallCase:{file:'paperModel.ts',names:['rebuildSmallCase']},
 evaluate:{file:'model.ts',names:['evaluate']},
 candidateSearch:{file:'model.ts',names:['combinations','candidateBest']},
};
type Token={text:string;kind:string};
const printer=ts.createPrinter({newLine:ts.NewLineKind.LineFeed});
const samples:Record<string,{text:string;lines:Token[][]}>={};
for(const [key,spec] of Object.entries(specs)){
 const original=ts.createSourceFile(spec.file,fs.readFileSync(`src/${spec.file}`,'utf8'),ts.ScriptTarget.Latest,true);
 const declarations=spec.names.map(name=>{
  const node=original.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text===name);
  if(!node)throw Error(`Missing function ${name}`);
  return printer.printNode(ts.EmitHint.Unspecified,node,original).trim();
 });
 const text=declarations.join('\n\n');
 const formatted=ts.createSourceFile(spec.file,text,ts.ScriptTarget.Latest,true);
 const leaves:{start:number;end:number;kind:ts.SyntaxKind}[]=[];
 function walk(node:ts.Node){
  const children=node.getChildren(formatted);
  if(children.length){children.forEach(walk);return;}
  const start=node.getStart(formatted),end=node.getEnd();
  if(end>start)leaves.push({start,end,kind:node.kind});
 }
 walk(formatted);
 const tokens:Token[]=[];
 let cursor=0;
 for(const leaf of leaves.sort((a,b)=>a.start-b.start)){
  if(leaf.start<cursor)throw Error('Overlapping syntax tokens');
  if(leaf.start>cursor){const gap=text.slice(cursor,leaf.start);tokens.push({text:gap,kind:/\/\*|\/\//.test(gap)?'comment':'plain'});}
  const value=text.slice(leaf.start,leaf.end),kind=leaf.kind;
  const style=kind>=ts.SyntaxKind.FirstKeyword&&kind<=ts.SyntaxKind.LastKeyword?'keyword':
   kind===ts.SyntaxKind.NumericLiteral?'number':
   [ts.SyntaxKind.StringLiteral,ts.SyntaxKind.NoSubstitutionTemplateLiteral,ts.SyntaxKind.TemplateHead,ts.SyntaxKind.TemplateMiddle,ts.SyntaxKind.TemplateTail].includes(kind)?'string':
   kind===ts.SyntaxKind.Identifier?(/^[A-Z]/.test(value)?'type':/^\s*(<[^>]+>)?\s*\(/.test(text.slice(leaf.end))?'function':'identifier'):'punctuation';
  tokens.push({text:value,kind:style});cursor=leaf.end;
 }
 if(cursor<text.length)tokens.push({text:text.slice(cursor),kind:'plain'});
 if(tokens.map(t=>t.text).join('')!==text)throw Error('Syntax rendering lost source text');
 const lines:Token[][]=[[]];
 for(const token of tokens){
  token.text.split('\n').forEach((part,i)=>{if(i)lines.push([]);if(part)lines.at(-1)!.push({text:part,kind:token.kind});});
 }
 samples[key]={text,lines};
}
fs.mkdirSync('src/generated',{recursive:true});
fs.writeFileSync('src/generated/codeSamples.json',JSON.stringify(samples,null,2)+'\n');
console.log(`Formatted and highlighted ${Object.keys(samples).length} source excerpts.`);
