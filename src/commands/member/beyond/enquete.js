import { PREFIX } from '../../../config.js';
import { runBeyond } from '../../../services/aethaelBeyond.js';
export default { name: 'beyond-enquete', description: 'AETHAEL Beyond: enquete', commands: ['enquete'], usage: `${PREFIX}enquete`, /** @param {CommandHandleProps} props */ handle: async props => runBeyond('enquete',props) };
