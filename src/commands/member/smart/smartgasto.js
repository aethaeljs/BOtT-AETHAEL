import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smartgasto', description: 'AETHAEL SMART: gasto', commands: ['smartgasto'], usage: `${PREFIX}smartgasto`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('gasto', props) };
