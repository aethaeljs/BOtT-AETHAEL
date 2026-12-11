import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smart', description: 'AETHAEL SMART: smart', commands: ['smart'], usage: `${PREFIX}smart`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('smart', props) };
