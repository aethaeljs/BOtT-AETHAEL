import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smartapagar', description: 'AETHAEL SMART: apagar', commands: ['smartapagar'], usage: `${PREFIX}smartapagar`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('apagar', props) };
