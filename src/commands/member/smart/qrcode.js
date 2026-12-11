import {runTools} from '../../../services/aethaelTools.js';
export default {name:'qrcode',description:'SMART qrcode',commands:['qrcode'],usage:'+qrcode',handle: p=>runTools('qrcode',p)};
