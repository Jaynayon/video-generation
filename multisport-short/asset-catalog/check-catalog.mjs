import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const projectRoot=path.resolve(here,'..');
const manifestDir=path.join(here,'manifests');
const errors=[];
const allItems=[];
const statuses=new Set(['draft','review','approved','deprecated']);
const scopes=new Set(['shared','venue-local','video-local']);
const provenanceKinds=new Set(['project-native','external','adapted']);

function fail(where,message){errors.push(`${where}: ${message}`);}
function isRecord(value){return value!==null&&typeof value==='object'&&!Array.isArray(value);}
function string(value){return typeof value==='string'&&value.trim().length>0;}
function stringArray(value,where){
  if(!Array.isArray(value)||value.some(item=>!string(item)))fail(where,'expected an array of non-empty strings');
}
async function existingProjectFile(relative,where){
  if(!string(relative)){fail(where,'expected a project-relative file path');return;}
  if(path.isAbsolute(relative)){fail(where,`absolute path is not allowed: ${relative}`);return;}
  const resolved=path.resolve(projectRoot,relative);
  if(!resolved.startsWith(projectRoot+path.sep)){fail(where,`path leaves the project: ${relative}`);return;}
  try{if(!(await fs.stat(resolved)).isFile())fail(where,`not a file: ${relative}`);}
  catch{fail(where,`file does not exist: ${relative}`);}
}

let list;
try{list=JSON.parse(await fs.readFile(path.join(manifestDir,'index.json'),'utf8'));}
catch(error){console.error(`Could not read manifests/index.json: ${error.message}`);process.exit(1);}
if(list.schemaVersion!==1)fail('manifests/index.json','schemaVersion must be 1');
if(!Array.isArray(list.manifests)||list.manifests.length===0)fail('manifests/index.json','manifests must be a non-empty array');
if(Array.isArray(list.manifests)){
  if(new Set(list.manifests).size!==list.manifests.length)fail('manifests/index.json','manifest paths must be unique');
  for(const file of list.manifests){
    if(!string(file)||path.basename(file)!==file||!file.endsWith('.json')){fail('manifests/index.json',`invalid manifest filename: ${file}`);continue;}
    let manifest;
    try{manifest=JSON.parse(await fs.readFile(path.join(manifestDir,file),'utf8'));}
    catch(error){fail(file,`could not read JSON: ${error.message}`);continue;}
    if(manifest.schemaVersion!==1)fail(file,'schemaVersion must be 1');
    if(!string(manifest.category))fail(file,'category is required');
    if(!Array.isArray(manifest.items))fail(file,'items must be an array');
    for(const [index,item] of (Array.isArray(manifest.items)?manifest.items:[]).entries()){
      const where=`${file} item ${index+1}`;
      if(!isRecord(item)){fail(where,'item must be an object');continue;}
      for(const key of ['id','name','category','type','source','entryPoint','notes'])if(!string(item[key]))fail(where,`${key} is required`);
      if(string(item.id)&&! /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(item.id))fail(where,`invalid stable ID: ${item.id}`);
      if(item.category!==manifest.category)fail(where,`category ${item.category} does not match manifest category ${manifest.category}`);
      if(!scopes.has(item.scope))fail(where,`invalid scope: ${item.scope}`);
      if(!statuses.has(item.status))fail(where,`invalid status: ${item.status}`);
      stringArray(item.tags,`${where} tags`);
      stringArray(item.dependencies,`${where} dependencies`);
      stringArray(item.usedBy,`${where} usedBy`);
      if(item.variants!==undefined)stringArray(item.variants,`${where} variants`);
      if(item.style!==undefined)stringArray(item.style,`${where} style`);
      if(!isRecord(item.provenance)||!provenanceKinds.has(item.provenance.kind)||!string(item.provenance.origin))fail(where,'provenance must include an allowed kind and origin');
      if(item.approval!==undefined&&item.approval!==null){
        if(!isRecord(item.approval))fail(where,'approval must be an object or null');
        else if(item.approval.evidence!==undefined)stringArray(item.approval.evidence,`${where} approval evidence`);
      }
      if(item.status==='approved'&&(!isRecord(item.approval)||(!string(item.approval.date)&&(!Array.isArray(item.approval.evidence)||item.approval.evidence.length===0)))){
        fail(where,'approved records need a review date or evidence path');
      }
      if(string(item.id))allItems.push({item,where});
      await existingProjectFile(item.source,`${where} source`);
      if(item.preview!==undefined&&item.preview!==null)await existingProjectFile(item.preview,`${where} preview`);
      for(const usedBy of Array.isArray(item.usedBy)?item.usedBy:[])await existingProjectFile(usedBy,`${where} usedBy`);
      for(const evidence of Array.isArray(item.approval?.evidence)?item.approval.evidence:[])await existingProjectFile(evidence,`${where} approval evidence`);
    }
  }
}

const ids=new Map();
for(const row of allItems){
  if(ids.has(row.item.id))fail(row.where,`duplicate ID ${row.item.id} (also in ${ids.get(row.item.id)})`);
  else ids.set(row.item.id,row.where);
}
for(const {item,where} of allItems)for(const dependency of item.dependencies||[])if(!ids.has(dependency))fail(where,`unknown dependency ID ${dependency}`);

if(errors.length){
  console.error(`Asset catalog check failed with ${errors.length} issue${errors.length===1?'':'s'}:`);
  for(const error of errors)console.error(`- ${error}`);
  process.exitCode=1;
}else{
  const counts=Object.fromEntries([...new Set(allItems.map(({item})=>item.status))].sort().map(status=>[status,allItems.filter(({item})=>item.status===status).length]));
  console.log(`Asset catalog valid: ${allItems.length} records across ${list.manifests.length} category manifests.`);
  console.log(Object.entries(counts).map(([status,count])=>`${status} ${count}`).join(' · '));
}
