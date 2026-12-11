import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smartagenda', description: 'AETHAEL SMART: agenda', commands: ['smartagenda'], usage: `${PREFIX}smartagenda`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('agenda', props) };
