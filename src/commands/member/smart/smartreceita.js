import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smartreceita', description: 'AETHAEL SMART: receita', commands: ['smartreceita'], usage: `${PREFIX}smartreceita`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('receita', props) };
