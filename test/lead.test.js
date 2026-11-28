'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'../api/lead.js'),'utf8');

async function request({body={},method='POST',headers={},configured=true,enabled=true,fail=false}={}) {
  const messages=[];
  const context={module:{exports:null},process:{env:{...(enabled?{LEAD_FORM_ENABLED:'true'}:{}),...(configured?{EMAIL_APP_PASSWORD:'local test',LEAD_RECEIVER_EMAIL:'leads@example.test',EMAIL_SENDER:'sender@example.test'}:{})}},require:(mod)=>{
    assert.equal(mod,'nodemailer');
    return {createTransport:()=>({sendMail:async envelope=>{if(fail)throw Error();messages.push(envelope);}})};
  }};
  vm.runInNewContext(source,context);
  const res={setHeader(){},status(n){this.code=n;return this},json(b){this.body=b;return this}};
  await context.module.exports({method,headers,body},res);
  return {messages,res};
}
const body={name:'Test Homeowner',phone:'5165550100',town:'Lindenhurst',service:'Drain or sewer',message:'Test backup only',source:'google',medium:'organic',campaign:'business_profile'};
test('accepts a callback request with no email and includes town, service, and attribution',async()=>{
  const {messages,res}=await request({body});
  assert.equal(res.code,200);assert.equal(res.body.ok,true);
  assert.equal(messages[0].to,'leads@example.test');
  assert.ok(!messages[0].replyTo);
  assert.match(messages[0].text,/Lindenhurst/);
  assert.match(messages[0].text,/google \/ organic \/ business_profile/);
});
test('uses optional reply-to and still accepts older clients supplying core fields',async()=>{
  const {messages,res}=await request({body:{name:body.name,phone:body.phone,message:body.message,email:'homeowner@example.test'}});
  assert.equal(res.code,200);assert.equal(messages[0].replyTo,'homeowner@example.test');
});
test('does not send for invalid, cross-site, or honeypot submissions',async()=>{
  for(const [params,expected] of [[{body:{...body,service:'wrong'}},400],[{body,headers:{'sec-fetch-site':'cross-site'}},403],[{body:{...body,website:'spam'}},200],[{method:'GET'},405]]){
    const {messages,res}=await request(params);assert.equal(res.code,expected);assert.equal(messages.length,0);
  }
});
test('does not report success without credentials or on SMTP failure',async()=>{
  const a=await request({body,configured:false}),b=await request({body,fail:true});
  assert.equal(a.res.code,503);assert.equal(b.res.code,502);
  assert.equal(a.res.body.ok,undefined);assert.equal(b.res.body.ok,undefined);
});

test('review build does not deliver a submission even with mail credentials',async()=>{
  const {messages,res}=await request({body,enabled:false});
  assert.equal(res.code,503);
  assert.match(res.body.message,/Preview only/);
  assert.equal(messages.length,0);
});
