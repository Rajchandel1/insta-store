const fs=require('node:fs');
if(fs.existsSync('.env'))process.loadEnvFile('.env');
const required=['DATABASE_URL','DIRECT_URL','AUTH_SECRET','AUTH_URL','AUTH_GOOGLE_ID','AUTH_GOOGLE_SECRET','SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','SUPABASE_STORAGE_BUCKET'];
const missing=required.filter(k=>!process.env[k]?.trim());
if(missing.length){console.error('Missing environment variables: '+missing.join(', '));process.exit(1);}
if(process.env.AUTH_SECRET.length<32){console.error('AUTH_SECRET must be at least 32 characters');process.exit(1);}
for(const k of ['DATABASE_URL','DIRECT_URL','AUTH_URL','SUPABASE_URL']){try{new URL(process.env[k]);}catch{console.error('Invalid URL: '+k);process.exit(1);}}
console.log('Required environment variables are present.');
