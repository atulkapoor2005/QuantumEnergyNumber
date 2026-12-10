import {NextRequest,NextResponse} from 'next/server';
import {supabaseAdmin} from '@/lib/supabase';
export const runtime='nodejs';
export async function GET(req:NextRequest){
 const expected=process.env.ADMIN_DASHBOARD_KEY;
 if(!expected||req.headers.get('x-admin-key')!==expected)return NextResponse.json({error:'Unauthorized'},{status:401});
 const db=supabaseAdmin();const {data,error}=await db.from('leads').select('id,full_name,email,phone,city,date_of_birth,gender,created_at,energy_reports(personal_energy_number,profile_number,success_direction,health_direction,relationship_direction,wisdom_direction,annual_star,annual_colour,annual_keyword,email_status)').order('created_at',{ascending:false}).limit(500);
 if(error)return NextResponse.json({error:error.message},{status:500});return NextResponse.json({leads:data});
}
