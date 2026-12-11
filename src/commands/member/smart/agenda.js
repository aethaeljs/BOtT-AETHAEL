import {runSmart} from '../../../services/aethaelSmart.js';
export default {name:'agenda',description:'SMART agenda',commands:['agenda'],usage:'+agenda',handle: p=>runSmart('agenda',p)};
