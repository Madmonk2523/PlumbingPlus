'use strict';
const nodemailer = require('nodemailer');
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SERVICES = new Set(['Leak or plumbing repair','Drain or sewer','Water heater or heating','Fixtures or renovation','Something else']);
const clean = (value,limit) => typeof value === 'string' ? value.replace(/\u0000/g,'').trim().slice(0,limit) : '';
const attribution = value => clean(value,64).replace(/[^a-z0-9._ -]/gi,'');
function validateLead(body) {
  const lead = {
    name:clean(body.name,100).replace(/[\r\n]+/g,' '),
    phone:clean(body.phone,30), email:clean(body.email,160), town:clean(body.town,80),
    service:clean(body.service,60), message:clean(body.message,1800),
    source:attribution(body.source), medium:attribution(body.medium), campaign:attribution(body.campaign)
  };
  const digits = lead.phone.replace(/\D/g,'');
  if (lead.name.length < 2) return {error:'Enter your name.'};
  if (!/^[0-9+() .-]+$/.test(lead.phone) || digits.length < 10 || digits.length > 15) return {error:'Enter a valid phone number with an area code.'};
  if (lead.email && !EMAIL.test(lead.email)) return {error:'Enter a valid email address or leave it blank.'};
  if (lead.service && !SERVICES.has(lead.service)) return {error:'Choose a service from the list.'};
  if (!lead.message) return {error:'Briefly describe what needs attention.'};
  return {lead};
}

module.exports = async (req,res) => {
  res.setHeader('Cache-Control','no-store');
  if (req.method !== 'POST') { res.setHeader('Allow','POST'); return res.status(405).json({message:'Method not allowed.'}); }
  if (process.env.LEAD_FORM_ENABLED !== 'true') return res.status(503).json({message:'Preview only. Call (516) 732-0980 for service.'});
  if (req.headers?.['sec-fetch-site'] === 'cross-site') return res.status(403).json({message:'Open the form on the Pipes Plus site.'});
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (clean(body.website,100)) return res.status(200).json({ok:true});
  const {lead,error} = validateLead(body);
  if (error) return res.status(400).json({message:error});
  const receiver = process.env.LEAD_RECEIVER_EMAIL;
  const sender = process.env.EMAIL_SENDER;
  if (!process.env.EMAIL_APP_PASSWORD || !EMAIL.test(receiver || '') || !EMAIL.test(sender || '')) return res.status(503).json({message:'Online requests are temporarily unavailable.'});
  try {
    const transporter = nodemailer.createTransport({
      service:'gmail', auth:{user:sender,pass:process.env.EMAIL_APP_PASSWORD},
      connectionTimeout:5500,greetingTimeout:5500,socketTimeout:8500
    });
    const lines = [
      ['Name',lead.name],['Phone',lead.phone],['Email',lead.email||'Not supplied'],
      ['Town or ZIP',lead.town||'Not listed'],['Service',lead.service||'Not listed'],['Request',lead.message]
    ];
    if (lead.source || lead.medium || lead.campaign) lines.push(['Campaign',[lead.source,lead.medium,lead.campaign].filter(Boolean).join(' / ')]);
    await transporter.sendMail({
      from:{name:'Pipes Plus Website',address:sender},
      to:receiver,
      ...(lead.email ? {replyTo:lead.email} : {}),
      subject:'Pipes Plus website service request'+(lead.service ? ' | '+lead.service : ''),
      text:lines.map(([label,value])=>label+': '+value).join('\n')
    });
    return res.status(200).json({ok:true,message:'Lead sent'});
  } catch {
    return res.status(502).json({message:'Unable to deliver request.'});
  }
};
