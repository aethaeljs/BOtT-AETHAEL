import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smartnota', description: 'AETHAEL SMART: nota', commands: ['smartnota'], usage: `${PREFIX}smartnota`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('nota', props) };
