import {runSmart} from '../../../services/aethaelSmart.js';
export default {name:'tarefas',description:'SMART tarefas',commands:['tarefas'],usage:'+tarefas',handle: p=>runSmart('tarefas',p)};
