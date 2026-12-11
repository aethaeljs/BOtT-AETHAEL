import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smartnotas', description: 'AETHAEL SMART: notas', commands: ['smartnotas'], usage: `${PREFIX}smartnotas`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('notas', props) };
