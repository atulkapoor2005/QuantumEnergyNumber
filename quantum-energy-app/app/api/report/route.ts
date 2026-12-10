import { NextRequest, NextResponse } from 'next/server';
import { jsPDF } from 'jspdf';
import { Resend } from 'resend';
import { calculateEnergyNumber,getProfile,getAnnual,universalActivations,Gender } from '@/lib/energy';
import { supabaseAdmin } from '@/lib/supabase';

export const runtime='nodejs';
const clean=(v:unknown)=>typeof v==='string'?v.trim():'';
export async function POST(req:NextRequest){
 try {
  const body=await req.json();
  const full_name=clean(body.fullName), email=clean(body.email).toLowerCase(), phone=clean(body.phone), city=clean(body.city), date_of_birth=clean(body.dob), gender=(body.gender==='female'?'female':'male') as Gender;
  if(!full_name||!email||!phone||!city||!date_of_birth||body.consent!==true) return NextResponse.json({error:'Complete all fields and provide consent.'},{status:400});
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({error:'Enter a valid email address.'},{status:400});
  if(phone.replace(/\D/g,'').length<7) return NextResponse.json({error:'Enter a valid phone number.'},{status:400});
  const calc=calculateEnergyNumber(date_of_birth,gender), profile=getProfile(calc.number,gender), annual=getAnnual(calc.number,gender);
  const db=supabaseAdmin();
  const {data:lead,error:leadError}=await db.from('leads').insert({full_name,email,phone,city,date_of_birth,gender,consent:true,consented_at:new Date().toISOString()}).select('id').single();
  if(leadError) throw leadError;
  const {data:report,error:reportError}=await db.from('energy_reports').insert({lead_id:lead.id,personal_energy_number:calc.number,profile_number:calc.profileNumber,birth_range_start:calc.startDate,birth_range_end:calc.endDate,report_year:2026,success_direction:profile.success,health_direction:profile.health,relationship_direction:profile.relationships,wisdom_direction:profile.wisdom,annual_star:annual.star,annual_colour:annual.color,annual_keyword:annual.keyword}).select('id').single();
  if(reportError) throw reportError;

  const pdf=new jsPDF(); const pageW=210, margin=17; let y=22;
  const line=(txt:string,size=10,color=[40,48,60])=>{pdf.setFontSize(size);pdf.setTextColor(color[0],color[1],color[2]);const lines=pdf.splitTextToSize(txt,pageW-margin*2); if(y+lines.length*5>280){pdf.addPage();y=20;}pdf.text(lines,margin,y);y+=lines.length*5+3;};
  pdf.setFillColor(17,31,53);pdf.rect(0,0,210,48,'F');pdf.setTextColor(255,255,255);pdf.setFontSize(10);pdf.text('QUANTUM HEALING HUB  |  2026 EDITION',margin,17);pdf.setFontSize(22);pdf.text('Your Personal Energy Blueprint',margin,31);pdf.setFontSize(10);pdf.text(full_name,margin,40);y=60;
  line(`Personal Energy Number ${calc.number}  |  ${profile.name}`,16,[145,108,51]);
  line(`Birth date: ${date_of_birth}   •   Calculation range: ${calc.startDate} to ${calc.endDate}`);
  if(profile.genderSpecificNote) line(profile.genderSpecificNote,9,[90,90,90]);
  line('YOUR FOUR PERSONAL DIRECTIONS',13,[20,48,75]);
  line(`Success & career: ${profile.success}`);line(`Health & wellbeing: ${profile.health}`);line(`Relationships: ${profile.relationships}`);line(`Wisdom & reflection: ${profile.wisdom}`);
  line('ENERGY ARCHETYPE',13,[20,48,75]);line(profile.essence);line(profile.summary);
  line('2026 SUCCESS OUTLOOK',13,[20,48,75]);line(`${annual.direction} • ${annual.star} • Quantum colour: ${annual.color} • Key word: ${annual.keyword}`);line(annual.summary);
  annual.focus.forEach((f:string)=>line(`• ${f}`));
  line('PERSONAL PROFILE THEMES',13,[20,48,75]);line(`Career themes: ${profile.career.join('; ')}`);line(`Health direction: ${profile.healthNotes}`);line(`Relationship direction: ${profile.relationshipNotes}`);line(`Wisdom direction: ${profile.wisdomNotes}`);
  line('2026 FENG SHUI ACTIVATIONS',13,[20,48,75]);universalActivations.forEach(a=>line(`${a.direction} — ${a.star}: ${a.suggestion}`));
  line('IMPORTANT NOTE',12,[20,48,75]);line('This report summarises traditional Feng Shui and energy-number interpretations from the supplied 2026 handbook. It is intended for personal reflection and educational purposes, not as medical, financial or professional advice. Health-related content is not a diagnosis or prediction.');
  line('Calculation source: Energy Number for 2026 handbook, birthday table and personal profile chapters; annual interpretation from the 2026 success predictions and Feng Shui activations sections.',8,[110,110,110]);
  const pdfBytes=Buffer.from(pdf.output('arraybuffer'));
  const storagePath=`${lead.id}/${report.id}.pdf`;
  const {error:uploadError}=await db.storage.from('energy-reports').upload(storagePath,pdfBytes,{contentType:'application/pdf',upsert:true});
  if(uploadError) throw uploadError;
  await db.from('energy_reports').update({pdf_storage_path:storagePath}).eq('id',report.id);
  if(!process.env.RESEND_API_KEY||!process.env.REPORT_FROM_EMAIL) throw new Error('Email service is not configured. Your report was saved; configure Resend to enable email delivery.');
  const resend=new Resend(process.env.RESEND_API_KEY);
  const sent=await resend.emails.send({from:process.env.REPORT_FROM_EMAIL,to:email,subject:'Your 2026 Personal Energy Blueprint',html:`<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#243247"><h1 style="color:#172d4a">Your 2026 Personal Energy Blueprint</h1><p>Hello ${full_name.replace(/[<>]/g,'')},</p><p>Your personalised report is attached. It includes your Personal Energy Number, archetype, four personal directions and 2026 annual energy interpretation.</p><p>Regards,<br/>Quantum Healing Hub</p></div>`,attachments:[{filename:'2026-Personal-Energy-Blueprint.pdf',content:pdfBytes.toString('base64')}]});
  if(sent.error) throw new Error(sent.error.message);
  await db.from('energy_reports').update({email_status:'sent'}).eq('id',report.id);
  return NextResponse.json({ok:true,number:calc.number,profile:profile.name,reportId:report.id});
 } catch(e:any){console.error(e);return NextResponse.json({error:e?.message||'Unable to generate report.'},{status:500});}
}
