import {runSmart} from '../../../services/aethaelSmart.js';
export default {name:'cobranca',description:'SMART cobranca',commands:['cobranca'],usage:'+cobranca',handle: p=>runSmart('lembrete',p)};
