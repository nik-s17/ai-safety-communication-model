import {simulate} from './model.js';
onmessage=({data})=>{try{postMessage({id:data.id,result:simulate(data.params)});}catch(error){postMessage({id:data.id,error:error.message});}};
