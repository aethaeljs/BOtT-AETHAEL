import { PREFIX } from '../../../config.js';
import { runBeyond } from '../../../services/aethaelBeyond.js';
export default { name: 'beyond-beyond', description: 'AETHAEL Beyond: beyond', commands: ['beyond'], usage: `${PREFIX}beyond`, /** @param {CommandHandleProps} props */ handle: async props => runBeyond('beyond',props) };
