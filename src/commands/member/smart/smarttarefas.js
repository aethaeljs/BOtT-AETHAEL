import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smarttarefas', description: 'AETHAEL SMART: tarefas', commands: ['smarttarefas'], usage: `${PREFIX}smarttarefas`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('tarefas', props) };
