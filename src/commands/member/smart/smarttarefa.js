import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smarttarefa', description: 'AETHAEL SMART: tarefa', commands: ['smarttarefa'], usage: `${PREFIX}smarttarefa`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('tarefa', props) };
