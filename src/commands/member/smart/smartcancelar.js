import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smartcancelar', description: 'AETHAEL SMART: cancelar', commands: ['smartcancelar'], usage: `${PREFIX}smartcancelar`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('cancelar', props) };
