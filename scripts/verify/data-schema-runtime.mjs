import Ajv2020 from 'ajv/dist/2020.js';
import {schemas,semanticSchema} from './data-schema.mjs';
const ajv=new Ajv2020({allErrors:true,strict:true});
const validators=Object.fromEntries(Object.entries(schemas).map(([k,s])=>[k,ajv.compile(s)]));
export function validateData(w){
 const out=[];
 for(const [name,validate] of Object.entries(validators))if(!validate(w[name]))for(const e of validate.errors??[])out.push(name+e.instancePath+': '+e.keyword+' '+(e.params?.additionalProperty??e.params?.missingProperty??''));
 if(!out.length)out.push(...semanticSchema(w));
 return out;
}
