import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smartdividir', description: 'AETHAEL SMART: dividir', commands: ['smartdividir'], usage: `${PREFIX}smartdividir`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('dividir', props) };
