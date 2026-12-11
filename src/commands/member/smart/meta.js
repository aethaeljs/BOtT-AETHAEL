import {runSmart} from '../../../services/aethaelSmart.js';
export default {name:'meta',description:'SMART meta',commands:['meta'],usage:'+meta',handle: p=>runSmart('meta',p)};
