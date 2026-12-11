import {runSmart} from '../../../services/aethaelSmart.js';
export default {name:'gasto',description:'SMART gasto',commands:['gasto'],usage:'+gasto',handle: p=>runSmart('gasto',p)};
