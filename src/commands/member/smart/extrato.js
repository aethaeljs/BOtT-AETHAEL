import {runSmart} from '../../../services/aethaelSmart.js';
export default {name:'extrato',description:'SMART extrato',commands:['extrato'],usage:'+extrato',handle: p=>runSmart('extrato',p)};
