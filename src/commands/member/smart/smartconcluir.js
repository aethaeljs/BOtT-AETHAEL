import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smartconcluir', description: 'AETHAEL SMART: concluir', commands: ['smartconcluir'], usage: `${PREFIX}smartconcluir`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('concluir', props) };
