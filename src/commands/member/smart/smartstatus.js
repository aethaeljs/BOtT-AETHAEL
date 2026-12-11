import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smartstatus', description: 'AETHAEL SMART: status', commands: ['smartstatus'], usage: `${PREFIX}smartstatus`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('status', props) };
