import {runSmart} from '../../../services/aethaelSmart.js';
export default {name:'balanco',description:'SMART balanco',commands:['balanco'],usage:'+balanco',handle: p=>runSmart('balanco',p)};
