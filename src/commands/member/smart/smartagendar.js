import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smartagendar', description: 'AETHAEL SMART: agendar', commands: ['smartagendar'], usage: `${PREFIX}smartagendar`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('agendar', props) };
