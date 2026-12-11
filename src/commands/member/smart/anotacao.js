import {runSmart} from '../../../services/aethaelSmart.js';
export default {name:'anotacao',description:'SMART anotacao',commands:['anotacao'],usage:'+anotacao',handle: p=>runSmart('nota',p)};
