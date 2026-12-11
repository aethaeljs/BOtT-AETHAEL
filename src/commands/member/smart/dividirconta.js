import {runSmart} from '../../../services/aethaelSmart.js';
export default {name:'dividirconta',description:'SMART dividirconta',commands:['dividirconta'],usage:'+dividirconta',handle: p=>runSmart('dividir',p)};
