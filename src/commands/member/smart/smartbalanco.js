import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smartbalanco', description: 'AETHAEL SMART: balanco', commands: ['smartbalanco'], usage: `${PREFIX}smartbalanco`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('balanco', props) };
