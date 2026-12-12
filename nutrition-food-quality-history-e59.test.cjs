'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ROOT=path.resolve(__dirname,'..');

test('E59 history persistence is owner-scoped, bounded, stable-sorted and supports cursor/date filters',()=>{
 const source=fs.readFileSync(path.join(ROOT,'js/49-nutrition-persistence.js'),'utf8');
 const a=source.indexOf('async function loadFoodQualityHistory');const b=source.indexOf('function installHooks',a);assert.ok(a>=0&&b>a);const fn=source.slice(a,b);
 assert.match(fn,/currentUserId\(\)/);assert.match(fn,/\.eq\('user_id',uid\)/);assert.match(fn,/\.order\('changed_at',\{ascending:false\}\)\.order\('id',\{ascending:false\}\)/);
 assert.match(fn,/\.gte\('changed_at',from\)/);assert.match(fn,/\.lt\('changed_at',toExclusive\)/);assert.match(fn,/changed_at\.lt\.\$\{cursorAt\},and\(changed_at\.eq\.\$\{cursorAt\},id\.lt\.\$\{cursorId\}\)/);
 assert.match(fn,/Math\.min\(100/);assert.match(fn,/assertSameUser\(uid\)/);assert.match(fn,/Only accepts|previene inyección|injection/i);
});
test('E59 history UI exposes date filters, pagination and CSV export, with explicit loaded-record scope',()=>{
 const js=fs.readFileSync(path.join(ROOT,'js/85-nutrition-food-quality-history-e58.js'),'utf8');const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');const css=fs.readFileSync(path.join(ROOT,'css/139-nutrition-food-quality-history-pagination-e59.css'),'utf8');
 for(const token of ['e59-from','e59-to','e59-apply','e59-more','e59-export','exportVisibleCsv','loadMore','toExclusive','cursor'])assert.ok(js.includes(token),`missing ${token}`);
 assert.match(js,/La exportación incluye solo los eventos cargados/i);
 assert.match(html,/139-nutrition-food-quality-history-pagination-e59\.css\?v=e59/);assert.match(html,/85-nutrition-food-quality-history-e58\.js\?v=e59/);assert.match(css,/@media \(max-width:560px\)/);
});
test('E59 CSV export quotes fields and mitigates spreadsheet formula injection',()=>{
 const js=fs.readFileSync(path.join(ROOT,'js/85-nutrition-food-quality-history-e58.js'),'utf8');
 assert.match(js,/function csvCell\(value\)/);assert.match(js,/\^\[=\+@\\-\\t\\r\]/);assert.match(js,/before \(JSON\)|Antes \(JSON\)/);assert.match(js,/text\/csv;charset=utf-8/);
});
test('E59 applied date ranges use local calendar boundaries and validate reversed dates',()=>{
 const js=fs.readFileSync(path.join(ROOT,'js/85-nutrition-food-quality-history-e58.js'),'utf8');
 assert.match(js,/date\.setDate\(date\.getDate\(\)\+1\)/);assert.match(js,/La fecha inicial debe ser anterior o igual a la fecha final/);assert.match(js,/new Date\(year,month-1,day\)/);
});
