import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'lembrete', description: 'AETHAEL SMART: lembrete', commands: ['lembrete'], usage: `${PREFIX}lembrete`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('lembrete', props) };
