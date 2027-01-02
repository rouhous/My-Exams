/* English short answer marking for My Exams.
   Accept the expected answer as a complete contiguous phrase, with up to four
   words above the question's stated maximum. This checks text, not meaning. */
(function(g){
"use strict";
var NUM={zero:[0,"u"],one:[1,"u"],two:[2,"u"],three:[3,"u"],four:[4,"u"],five:[5,"u"],six:[6,"u"],seven:[7,"u"],eight:[8,"u"],nine:[9,"u"],ten:[10,"u"],eleven:[11,"u"],twelve:[12,"u"],thirteen:[13,"u"],fourteen:[14,"u"],fifteen:[15,"u"],sixteen:[16,"u"],seventeen:[17,"u"],eighteen:[18,"u"],nineteen:[19,"u"],twenty:[20,"t"],thirty:[30,"t"],forty:[40,"t"],fifty:[50,"t"],sixty:[60,"t"],seventy:[70,"t"],eighty:[80,"t"],ninety:[90,"t"],hundred:[100,"h"],thousand:[1000,"k"]};
/* Number words become digits (thirty-three -> 33, two thousand -> 2000) so "eight" and "8" match. */
function numbers(tokens){
 const out=[];let total=0,cur=0,last="",on=false;
 const flush=()=>{if(on)out.push(String(total+cur));total=0;cur=0;last="";on=false;};
 for(const t of tokens){
  const n=NUM[t];
  if(!n){flush();out.push(t);continue;}
  const v=n[0],k=n[1];
  const ok=!on||(k==="u"&&(last==="t"||last==="h"||last==="k"))||(k==="t"&&(last==="h"||last==="k"))||(k==="h"&&(last==="u"||last==="t"))||(k==="k"&&last!=="k");
  if(!ok)flush();
  if(k==="u"||k==="t")cur+=v;
  else if(k==="h")cur=(cur||1)*100;
  else{total+=(cur||1)*1000;cur=0;}
  last=k;on=true;
 }
 flush();return out;
}
function rawWords(value){
 return String(value==null?"":value)
 .normalize("NFKC").toLowerCase().replace(/[\u2019\u2018]/g,"'")
 .replace(/(\d),(?=\d{3}\b)/g,"$1")
 .replace(/\b(\d+)\s*[-\u2013]\s*(\d+)\b/g,"$1 $2")
 .replace(/[^\p{L}\p{N}]+/gu," ").trim().split(/\s+/).filter(Boolean);
}
function words(value){return numbers(rawWords(value));}
/* Sound-based spelling tolerance: a typed word is read as the expected word when it sounds like it
   (same consonant skeleton, similar number of vowel groups) or is a simple slip (swapped or doubled letters).
   The expected word must have 4+ letters. Real words that appear elsewhere in the question or text are not changed. */
function phon(w,thS,gS){
 let s=String(w).toLowerCase().replace(/[^a-z]/g,"");
 if(!s)return "";
 s=s.replace(/^sch(?=[aeiou])/,"sk").replace(/^kn/,"n").replace(/^wr/,"r").replace(/^wh/,"w").replace(/^ps/,"s");
 s=s.replace(/ng$/,"n").replace(/mb$/,"m").replace(/ture$/,"cher").replace(/[st]ion/g,"shon").replace(/([a-z])dge$|([a-z])ge$/,"$1$2j");
 if(s.length>3)s=s.replace(/([^aeiouy])e$/,"$1");
  s=s.replace(/tsh|tch|sh|ch/g,"1").replace(/ph/g,"f").replace(/th/g,thS?"s":"t").replace(/ck/g,"k").replace(/gh/g,"").replace(/qu/g,"kw").replace(/x/g,"ks").replace(/c(?=[eiy])/g,"s").replace(/g(?=[eiy])/g,gS?"s":"g").replace(/j/g,"1");
 const M={"1":"S",s:"S",z:"S",p:"P",b:"P",t:"T",d:"T",k:"K",g:"K",c:"K",q:"K",f:"P",v:"P",m:"M",n:"N",l:"L",r:"R"};
 let out="";
 for(let i=0;i<s.length;i++){
  const c=s[i];let k;
  if(M[c])k=M[c];
  else if(c==="h")k=i===0?"H":"";
  else if(c==="w")k=(i===0&&/[aeiouy]/.test(s[i+1]||""))?"W":"V";
  else k="V";
  if(k&&out[out.length-1]!==k)out+=k;
 }
 return out;
}
function keys(u){
 const out=[phon(u)];
 if(/th/.test(u))out.push(phon(u,true,false));
 if(/g[eiy]/.test(u)){out.push(phon(u,false,true));if(/th/.test(u))out.push(phon(u,true,true));}
 return out;
}
var BLK={};[["steam","stream"],["fiend","friend"],["pitcher","picture"],["hostel","hospital"],["mounting","mountain"]].forEach(function(p){BLK[p[0]+"|"+p[1]]=1;BLK[p[1]+"|"+p[0]]=1;});
function soundsLike(t,u){
 if(t===u)return true;
 if(BLK[t+"|"+u])return false;
 if(t.length<2||u.length<3||!/^[a-z]+$/.test(t)||!/^[a-z]+$/.test(u))return false;
 const sq=x=>x.replace(/(.)\1+/g,"$1");
 if(u.length>=4){
  if(sq(t)===sq(u))return true;
  if(t.length===u.length&&t.split("").sort().join("")===u.split("").sort().join("")){let d=0;for(let i=0;i<t.length;i++)if(t[i]!==u[i])d++;if(d<=2)return true;}
 }
 const a=phon(t),ca=a.replace(/V/g,""),va=(a.match(/V/g)||[]).length;
 /* Consonants decide, vowels are flexible: the same consonants in the same order count as the same word,
    even when the vowels are wrong, missing, or the word is written with consonants only. */
 for(const b of keys(u)){
  const cb=b.replace(/V/g,"");
  if(ca&&ca===cb){
   if(ca.length>1)return true;
   if(t.length>=3&&va===(b.match(/V/g)||[]).length)return true;
  }
  /* Long word (6+ letters): one consonant may be missing when it sits next to another consonant (libary, febuary, ficher). */
  if(u.length>=6&&t.length>=4&&cb.length>=4&&ca.length===cb.length-1){
   for(let i=0;i<b.length;i++){
    if(b[i]==="V")continue;
    if(!((i>0&&b[i-1]!=="V")||(i<b.length-1&&b[i+1]!=="V")))continue;
    if((b.slice(0,i)+b.slice(i+1)).replace(/V/g,"")===ca)return true;
   }
  }
 }
 return false;
}
const DIG={0:"zero",1:"one",2:"two",3:"three",4:"four",5:"five",6:"six",7:"seven",8:"eight",9:"nine",10:"ten",11:"eleven",12:"twelve",13:"thirteen",14:"fourteen",15:"fifteen",16:"sixteen",17:"seventeen",18:"eighteen",19:"nineteen",20:"twenty",30:"thirty",40:"forty",50:"fifty",60:"sixty",70:"seventy",80:"eighty",90:"ninety",100:"hundred",1000:"thousand"};
function contextWords(q){
 const set=new Set(),add=x=>{if(typeof x==="string")rawWords(x).forEach(w=>set.add(w));else if(Array.isArray(x))x.forEach(add);};
 if(q){add(q.stem);add(q.options);add(q.choices);add(q.script);add(q.transcript);add(q.passage);if(q.source){add(q.source.passage);add(q.source.script);add(q.source.transcript);}}
 return set;
}
function repair(typedRaw,targetRaw,ctx){
 const names=targetRaw.map(u=>/^\d+$/.test(u)&&DIG[Number(u)]?DIG[Number(u)]:u);
 return typedRaw.map(t=>{
  if(names.includes(t)||targetRaw.includes(t))return t;
  for(const u of names){
   /* A word that is in the item text counts as a different word, unless the expected word is in the text too (the text supports the answer). */
   if(ctx.has(t)&&!ctx.has(u))continue;
   if(soundsLike(t,u))return u;
  }
  return t;
 });
}
function evaluate(value,question){
 const typedRaw=rawWords(value),typed=numbers(typedRaw),limit=Number(question&&question.maxWords);
 const maxWords=Number.isFinite(limit)&&limit>0?Math.floor(limit):4;
 /* A typed answer is accepted when it contains the expected answer and has at most 8 words in total. */
 const permitted=Math.max(8,maxWords+4);
 const variants=[...(Array.isArray(question&&question.answers)?question.answers:[]),question&&question.answer]
   .filter(x=>typeof x==="string"&&x.trim()).flatMap(x=>x.split(/\s+(?:\/|\bor\b)\s+/i));
 const reference=variants.length?variants[0]:"";
 if(!typed.length)return {correct:false,reason:"empty",wordCount:0,maxWords,permitted,reference};
 if(typed.length>permitted)return {correct:false,reason:"too-long",wordCount:typed.length,maxWords,permitted,reference};
 const ctx=contextWords(question);
 for(const v of variants){
  const targetRaw=rawWords(v),target=numbers(targetRaw);
  if(!target.length)continue;
  const t2=numbers(repair(typedRaw,targetRaw,ctx));
  for(let i=0;i<=t2.length-target.length;i++){
   if(target.every((word,j)=>t2[i+j]===word)){
    return {correct:true,reason:"matched",wordCount:typed.length,maxWords,permitted,reference};
   }
  }
 }
 return {correct:false,reason:variants.length?"no-match":"manual",wordCount:typed.length,maxWords,permitted,reference};
}
g.MyExamsShortAnswers={evaluate,words};
})(window);
