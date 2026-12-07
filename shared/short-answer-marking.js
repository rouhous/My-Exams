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
function words(value){
 return numbers(String(value==null?"":value)
 .normalize("NFKC").toLowerCase().replace(/[\u2019\u2018]/g,"'")
 .replace(/(\d),(?=\d{3}\b)/g,"$1")
 .replace(/\b(\d+)\s*[-\u2013]\s*(\d+)\b/g,"$1 $2")
 .replace(/[^\p{L}\p{N}]+/gu," ").trim().split(/\s+/).filter(Boolean));
}
function evaluate(value,question){
 const typed=words(value),limit=Number(question&&question.maxWords);
 const maxWords=Number.isFinite(limit)&&limit>0?Math.floor(limit):4;
 /* A typed answer is accepted when it contains the expected answer and has at most 8 words in total. */
 const permitted=Math.max(8,maxWords+4);
 const variants=[...(Array.isArray(question&&question.answers)?question.answers:[]),question&&question.answer]
   .filter(x=>typeof x==="string"&&x.trim()).flatMap(x=>x.split(/\s+(?:\/|\bor\b)\s+/i));
 const reference=variants.length?variants[0]:"";
 if(!typed.length)return {correct:false,reason:"empty",wordCount:0,maxWords,permitted,reference};
 if(typed.length>permitted)return {correct:false,reason:"too-long",wordCount:typed.length,maxWords,permitted,reference};
 for(const v of variants){
  const target=words(v);
  if(!target.length)continue;
  for(let i=0;i<=typed.length-target.length;i++){
   if(target.every((word,j)=>typed[i+j]===word)){
    return {correct:true,reason:"matched",wordCount:typed.length,maxWords,permitted,reference};
   }
  }
 }
 return {correct:false,reason:variants.length?"no-match":"manual",wordCount:typed.length,maxWords,permitted,reference};
}
g.MyExamsShortAnswers={evaluate,words};
})(window);
