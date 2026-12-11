import { PREFIX } from '../../../config.js';
import { runBeyond } from '../../../services/aethaelBeyond.js';
export default { name: 'beyond-worldboss', description: 'AETHAEL Beyond: worldboss', commands: ['worldboss'], usage: `${PREFIX}worldboss`, /** @param {CommandHandleProps} props */ handle: async props => runBeyond('worldboss',props) };
