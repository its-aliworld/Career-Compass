import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../worker/index.js';

const database = new DatabaseSync(':memory:');
database.exec(readFileSync(new URL('../drizzle/0000_workspaces.sql', import.meta.url),'utf8'));
const env = {DB:{prepare(sql){
  return {bind(...values){
    return {
      first: async () => database.prepare(sql).get(...values),
      run: async () => ({meta: database.prepare(sql).run(...values)})
    };
  }};
}}};
const url = 'https://career.example/api/workspace';
const request = (id, body, origin = 'https://career.example') => worker.fetch(new Request(url,{
  method:body?'PUT':'GET',
  headers:{...(id?{'oai-authenticated-user-id':id,'oai-authenticated-user-email':id+'@example.com'}:{}),
    ...(body?{Origin:origin,'Content-Type':'application/json'}:{})},
  body:body?JSON.stringify(body):undefined
}),env);
const data = {answers:{energy:'Building software'},paths:[],experiments:[],skills:[],tasks:[],goals:[]};

test('account workspaces persist independently and stale writes are rejected', async ()=>{
  assert.equal((await request()).status,401);
  assert.equal((await request('alice',{account:'alice',revision:0,data},'https://elsewhere.example')).status,403);
  assert.equal((await request('alice',{account:'alice',revision:0,data})).status,200);
  assert.deepEqual(await (await request('alice')).json(),{signedIn:true,account:'alice',revision:1,data});
  assert.equal((await (await request('bob')).json()).data,null);
  assert.equal((await request('bob',{account:'alice',revision:0,data})).status,409);
  assert.equal((await request('alice',{account:'alice',revision:0,data})).status,409);
  assert.equal((await request('alice',{account:'alice',revision:1,data})).status,200);
  assert.equal((await (await request('alice')).json()).revision,2);
});
